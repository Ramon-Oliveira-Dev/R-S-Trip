import { supabase } from '../lib/supabase';

// Helper to generate a unique ID
export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'temp-' + Math.random().toString(36).substring(2, 15) + '-' + Date.now().toString(36);
}

export interface QueueItem {
  id: string;
  timestamp: number;
  action: 'create_trip' | 'update_trip' | 'delete_trip' | 'mark_completed_trip' | 'create_activity' | 'update_activity' | 'delete_activity' | 'update_couple' | 'update_sensory';
  payload: any;
}

export interface ConflictLog {
  id: string;
  timestamp: number;
  itemTitle: string;
  resolution: string;
  type: 'lww_client_won' | 'lww_server_won' | 'merge_success';
}

class OfflineSyncManager {
  private queueKey = 'rs_offline_queue';
  private conflictKey = 'rs_conflict_log';
  private simOfflineKey = 'rs_simulated_offline';
  
  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkChange(true));
      window.addEventListener('offline', () => this.handleNetworkChange(false));
      // Auto-run sync periodically if online and queue has items
      setInterval(() => {
        if (this.isOnline() && this.getQueue().length > 0) {
          this.syncQueue();
        }
      }, 8000);
    }
  }

  // --- ONLINE / OFFLINE CHECKS ---
  
  public isSimulatedOffline(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(this.simOfflineKey) === 'true';
  }

  public setSimulatedOffline(status: boolean) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.simOfflineKey, status ? 'true' : 'false');
    this.notifyStatusUpdate();
    if (!status) {
      this.syncQueue();
    }
  }

  public isOnline(): boolean {
    if (typeof window === 'undefined') return true;
    const realOnline = navigator.onLine;
    const simulated = this.isSimulatedOffline();
    return realOnline && !simulated;
  }

  private handleNetworkChange(online: boolean) {
    this.notifyStatusUpdate();
    if (online && !this.isSimulatedOffline()) {
      this.syncQueue();
    }
  }

  private notifyStatusUpdate() {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('rs-offline-sync-updated', {
        detail: {
          isOnline: this.isOnline(),
          isSimulated: this.isSimulatedOffline(),
          queueSize: this.getQueue().length
        }
      }));
    }
  }

  // --- CACHE GENERAL ACCESSORS ---

  public getCache<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue;
    const content = localStorage.getItem(`rs_cache_${key}`);
    return content ? JSON.parse(content) : defaultValue;
  }

  public setCache<T>(key: string, data: T) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`rs_cache_${key}`, JSON.stringify(data));
  }

  // --- QUEUE MANAGEMENT ---

  public getQueue(): QueueItem[] {
    return this.getCache<QueueItem[]>(this.queueKey, []);
  }

  private saveQueue(queue: QueueItem[]) {
    this.setCache<QueueItem[]>(this.queueKey, queue);
    this.notifyStatusUpdate();
  }

  public addToQueue(action: QueueItem['action'], payload: any) {
    const queue = this.getQueue();
    const item: QueueItem = {
      id: generateUUID(),
      timestamp: Date.now(),
      action,
      payload
    };
    queue.push(item);
    this.saveQueue(queue);

    // Auto-trigger sync in background if online
    if (this.isOnline()) {
      this.syncQueue();
    }
  }

  // --- CONFLICT LOGS ---

  public getConflictLogs(): ConflictLog[] {
    return this.getCache<ConflictLog[]>(this.conflictKey, []);
  }

  public addConflictLog(log: Omit<ConflictLog, 'id' | 'timestamp'>) {
    const logs = this.getConflictLogs();
    const newLog: ConflictLog = {
      ...log,
      id: generateUUID(),
      timestamp: Date.now()
    };
    logs.unshift(newLog); // Add to beginning of list
    // Limit to 50 logs
    if (logs.length > 50) logs.pop();
    this.setCache<ConflictLog[]>(this.conflictKey, logs);
    
    // Dispatch event so UI can toast can be displayed
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('rs-conflict-detected', { detail: newLog }));
    }
  }

  public clearConflictLogs() {
    this.setCache<ConflictLog[]>(this.conflictKey, []);
  }

  // --- TRANSFORMATION HELPERS ---

  private localToDbActivity(act: any, tripId: string) {
    return {
      trip_id: tripId,
      day_number: Number(act.dayNumber) || 1,
      activity_time: act.time ? this.parseTimeStr(act.time) : null,
      title: act.title || 'Atividade Sem Título',
      description: act.description || '',
      location_name: act.locationName || '',
      estimated_cost: Number(act.estimatedCost) || 0
    };
  }

  private parseTimeStr(timeStr: string) {
    if (!timeStr || typeof timeStr !== 'string') return null;
    const match = timeStr.match(/(\d+)[:h](\d+)?\s*(AM|PM)?/i);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const mins = match[2] || '00';
    const ampm = match[3] ? match[3].toUpperCase() : null;
    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
    return `${hours.toString().padStart(2, '0')}:${mins.padStart(2, '0')}:00`;
  }

  // --- THE SYNC ENGINE (With LWW Conflict Resolution) ---

  public async syncQueue(): Promise<{ successCount: number; unresolvedCount: number }> {
    if (!this.isOnline()) {
      return { successCount: 0, unresolvedCount: this.getQueue().length };
    }

    const queue = this.getQueue();
    if (queue.length === 0) return { successCount: 0, unresolvedCount: 0 };

    let successCount = 0;
    let unresolvedCount = 0;
    const remainingQueue: QueueItem[] = [];

    // Process queued elements sequentially to guarantee causal order of operations
    for (const item of queue) {
      try {
        switch (item.action) {
          case 'create_trip': {
            const { id, coupleId, destination, start_date, end_date, activities, clientTimestamp } = item.payload;
            
            // Check if trip already exists on server
            const { data: existingTrip } = await supabase.from('trips').select('id').eq('id', id).maybeSingle();
            
            if (!existingTrip) {
              const { error } = await supabase.from('trips').insert([{
                id,
                couple_id: coupleId,
                destination,
                start_date,
                end_date,
                status: 'planejada'
              }]);
              if (error) throw error;

              // Insert sub itineraries
              if (activities && activities.length > 0) {
                const mapped = activities.map((act: any) => ({
                  id: act.id,
                  trip_id: id,
                  day_number: act.dayNumber,
                  activity_time: act.time ? this.parseTimeStr(act.time) : null,
                  title: act.title,
                  description: act.description,
                  location_name: act.locationName,
                  estimated_cost: act.estimatedCost || 0
                }));
                const { error: itinErr } = await supabase.from('itineraries').insert(mapped);
                if (itinErr) console.warn("Failed syncing batch activities offline", itinErr);
              }
              
              this.addConflictLog({
                itemTitle: destination,
                type: 'merge_success',
                resolution: `Nova viagem sincronizada na nuvem com ${activities?.length || 0} atividades.`
              });
            }
            successCount++;
            break;
          }

          case 'update_trip': {
            const { tripId, destination, clientTimestamp } = item.payload;
            
            // LWW Conflict Check: fetch existing server version
            const { data: serverTrip } = await supabase.from('trips').select('destination, updated_at').eq('id', tripId).maybeSingle();
            
            if (serverTrip) {
              const serverUpdatedAt = serverTrip.updated_at ? new Date(serverTrip.updated_at).getTime() : 0;
              
              // If server has a newer modification than our client edit timestamp, conflict!
              if (serverUpdatedAt > clientTimestamp) {
                this.addConflictLog({
                  itemTitle: `Viagem: ${destination}`,
                  type: 'lww_server_won',
                  resolution: `Conflito de edição de título de viagem. A alteração em nuvem (${serverTrip.destination}) prevaleceu sobre a versão local mais antiga (${destination}).`
                });
                // Update local cache titles to match server to resolve conflict
                const trips = this.getCache<any[]>('trips', []);
                const updated = trips.map(t => t.id === tripId ? { ...t, destination: serverTrip.destination } : t);
                this.setCache('trips', updated);
              } else {
                // Client won (is newer)
                const { error } = await supabase.from('trips').update({ destination }).eq('id', tripId);
                if (error) throw error;
                this.addConflictLog({
                  itemTitle: `Viagem: ${destination}`,
                  type: 'lww_client_won',
                  resolution: `Título da viagem reconciliado e atualizado na nuvem para "${destination}" por Ramón & Sarah.`
                });
              }
            } else {
              // Just apply it
              await supabase.from('trips').update({ destination }).eq('id', tripId);
            }
            successCount++;
            break;
          }

          case 'delete_trip': {
            const { tripId } = item.payload;
            const { error } = await supabase.from('trips').delete().eq('id', tripId);
            if (error) throw error;
            successCount++;
            break;
          }

          case 'mark_completed_trip': {
            const { tripId } = item.payload;
            const { error } = await supabase.from('trips').update({ status: 'concluida' }).eq('id', tripId);
            if (error) throw error;
            successCount++;
            break;
          }

          case 'create_activity': {
            const { tripId, activity, clientTimestamp } = item.payload;
            // Ensure no duplicate insertion
            const { data: existingAct } = await supabase.from('itineraries').select('id').eq('id', activity.id).maybeSingle();
            
            if (!existingAct) {
              const dbRecord = {
                id: activity.id,
                trip_id: tripId,
                day_number: activity.dayNumber,
                activity_time: activity.time ? this.parseTimeStr(activity.time) : null,
                title: activity.title,
                description: activity.description,
                location_name: activity.locationName,
                estimated_cost: Number(activity.estimatedCost) || 0
              };
              const { error } = await supabase.from('itineraries').insert([dbRecord]);
              if (error) throw error;
              
              this.addConflictLog({
                itemTitle: activity.title,
                type: 'merge_success',
                resolution: `Nova atividade "${activity.title}" criada offline adicionada à nuvem com sucesso.`
              });
            }
            successCount++;
            break;
          }

          case 'update_activity': {
            const { id, activity, clientTimestamp } = item.payload;
            
            // Check Conflict using LWW
            const { data: serverAct } = await supabase.from('itineraries').select('title, updated_at').eq('id', id).maybeSingle();
            
            if (serverAct) {
              const serverUpdatedAt = serverAct.updated_at ? new Date(serverAct.updated_at).getTime() : 0;
              
              if (serverUpdatedAt > clientTimestamp) {
                // Server record update is newer than our local offline change! Server wins.
                this.addConflictLog({
                  itemTitle: activity.title,
                  type: 'lww_server_won',
                  resolution: `Conflito em "${activity.title}". Outro dispositivo atualizou este item mais tarde na nuvem. A versão da nuvem prevaleceu sobre Ramón & Sarah.`
                });
                // Re-fetch clean itinerary versions after finishing queue sync
              } else {
                // Client won (clientTimestamp is newer)
                const dbToUpdate: any = {
                  day_number: activity.dayNumber,
                  title: activity.title,
                  description: activity.description,
                  location_name: activity.locationName,
                  estimated_cost: Number(activity.estimatedCost) || 0
                };
                if (activity.time !== undefined) {
                  dbToUpdate.activity_time = this.parseTimeStr(activity.time);
                }
                const { error } = await supabase.from('itineraries').update(dbToUpdate).eq('id', id);
                if (error) throw error;
                
                this.addConflictLog({
                  itemTitle: activity.title,
                  type: 'lww_client_won',
                  resolution: `Itinerário atualizado: "${activity.title}" reconciliado na nuvem (última escrita prevaleceu).`
                });
              }
            } else {
              // Activity deleted on server or doesn't exist
              const dbToUpdate: any = {
                day_number: activity.dayNumber,
                title: activity.title,
                description: activity.description,
                location_name: activity.locationName,
                estimated_cost: Number(activity.estimatedCost) || 0
              };
              if (activity.time !== undefined) {
                dbToUpdate.activity_time = this.parseTimeStr(activity.time);
              }
              await supabase.from('itineraries').update(dbToUpdate).eq('id', id);
            }
            successCount++;
            break;
          }

          case 'delete_activity': {
            const { id } = item.payload;
            const { error } = await supabase.from('itineraries').delete().eq('id', id);
            if (error) throw error;
            successCount++;
            break;
          }

          case 'update_couple': {
            const { coupleId, partner1, partner2, establishedDate } = item.payload;
            
            const isFakeCouple = coupleId === 'couple-offline-id' || coupleId.includes('temp-');
            if (isFakeCouple) {
              console.warn("Ignoring online sync for fake offline couple id");
              successCount++;
              break;
            }

            const p1Updates: any = { name: partner1.name };
            if (partner1.email) p1Updates.email = partner1.email;
            if (partner1.avatar_url) p1Updates.avatar_url = partner1.avatar_url;
            const { error: p1Error } = await supabase.from('users').update(p1Updates).eq('id', partner1.id);
            if (p1Error) throw p1Error;

            const p2Updates: any = { name: partner2.name };
            if (partner2.email) p2Updates.email = partner2.email;
            if (partner2.avatar_url) p2Updates.avatar_url = partner2.avatar_url;
            const { error: p2Error } = await supabase.from('users').update(p2Updates).eq('id', partner2.id);
            if (p2Error) throw p2Error;

            const { error: coupleError } = await supabase.from('couples').update({ established_date: establishedDate }).eq('id', coupleId);
            if (coupleError) throw coupleError;

            this.addConflictLog({
              itemTitle: "Perfil do Casal",
              type: 'merge_success',
              resolution: `Perfil do casal Ramón & Sarah sincronizado com sucesso.`
            });
            successCount++;
            break;
          }

          case 'update_sensory': {
            const { tripId, ...payload } = item.payload;
            const { error } = await supabase.from('trips').update(payload).eq('id', tripId);
            if (error) throw error;

            // Sync with local cache
            const trips = this.getCache<any[]>('trips', []);
            const updatedTrips = trips.map((t: any) => t.id === tripId ? { ...t, ...payload } : t);
            this.setCache('trips', updatedTrips);

            this.addConflictLog({
              itemTitle: "Álbum Sensorial",
              type: 'merge_success',
              resolution: `Recordações sensoriais sincronizadas com o Supabase com sucesso.`
            });
            successCount++;
            break;
          }
        }
      } catch (err) {
        console.warn(`Sync failed for item ${item.id}`, err);
        unresolvedCount++;
        remainingQueue.push(item); // Retain in queue for next sync retry
      }
    }

    this.saveQueue(remainingQueue);
    this.notifyStatusUpdate();
    return { successCount, unresolvedCount };
  }
}

export const offlineSync = new OfflineSyncManager();
