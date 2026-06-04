import { supabase } from '../lib/supabase';
import type { TripPlan } from './ai';
import { offlineSync, generateUUID } from './offlineSync';

export function parseTime(timeStr: string) {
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

// Ensure local unique identification
export function generateId() {
  return generateUUID();
}

// 1. INITIALIZE DATABASE PRODUCING LOCAL CACHE
export async function initDB() {
  const isOnline = offlineSync.isOnline();
  let cached = offlineSync.getCache<any>('couple', null);
  
  if (isOnline) {
    try {
      const { data: users, error: usersError } = await supabase.from('users').select('*').order('id', { ascending: true }).limit(2);
      if (!usersError && users) {
        let partner1, partner2;
        if (users.length < 2) {
          // Check if ramon exists, if not create
          let rUser = users.find(u => u.email === 'ramon@example.com');
          if (!rUser) {
            const { data: newR } = await supabase.from('users').insert([{ email: 'ramon@example.com', name: 'Ramon', avatar_url: 'https://i.pravatar.cc/150?u=ramon' }]).select();
            rUser = newR?.[0];
          }
          // Check if sarah exists, if not create
          let sUser = users.find(u => u.email === 'sarah@example.com');
          if (!sUser) {
            const { data: newS } = await supabase.from('users').insert([{ email: 'sarah@example.com', name: 'Sarah', avatar_url: 'https://i.pravatar.cc/150?u=sarah' }]).select();
            sUser = newS?.[0];
          }
          partner1 = rUser;
          partner2 = sUser;
        } else {
          partner1 = users[0];
          partner2 = users[1];
        }

        const { data: couples } = await supabase.from('couples').select('*').order('id', { ascending: true }).limit(1);
        let couple;
        
        if (!couples || couples.length === 0) {
           const { data: newCouples } = await supabase.from('couples').insert([{ partner1_id: partner1?.id, partner2_id: partner2?.id, established_date: '2023-01-01' }]).select();
           couple = newCouples?.[0];
        } else {
          couple = couples[0];
        }
        
        const fresh = { couple, users: [partner1, partner2] };
        offlineSync.setCache('couple', fresh);
        return fresh;
      }
    } catch (e) {
      console.warn("initDB got network or database error, falling back to offline cache", e);
    }
  }
  
  if (!cached) {
    cached = {
      couple: { id: 'couple-offline-id', partner1_id: 'ramon-offline', partner2_id: 'sarah-offline', established_date: '2023-01-01' },
      users: [
        { id: 'ramon-offline', email: 'ramon@example.com', name: 'Ramon (Off-line)', avatar_url: 'https://i.pravatar.cc/150?u=ramon' },
        { id: 'sarah-offline', email: 'sarah@example.com', name: 'Sarah (Off-line)', avatar_url: 'https://i.pravatar.cc/150?u=sarah' }
      ]
    };
    offlineSync.setCache('couple', cached);
  }
  return cached;
}

// 2. SAVE TRIP PLAN (NEW TRIP ROUTE)
export async function saveTripPlan(coupleId: string, plan: TripPlan, startDate: string, endDate: string) {
  const tripId = generateUUID();
  const rawTrip = {
    id: tripId,
    couple_id: coupleId,
    destination: plan.destination || (plan as any).destino || "Viagem do Casal",
    start_date: startDate,
    end_date: endDate,
    status: 'planejada',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  // 2.1 Commit locally to cache immediately
  const trips = offlineSync.getCache<any[]>('trips', []);
  offlineSync.setCache('trips', [rawTrip, ...trips]);

  const localItineraries: any[] = [];
  if (plan.itinerary && Array.isArray(plan.itinerary)) {
    plan.itinerary.forEach((activity: any, index: number) => {
      const actId = generateUUID();
      const dbAct = {
        id: actId,
        trip_id: tripId,
        day_number: Number(activity.dayNumber) || Number(activity.day_number) || (index + 1),
        activity_time: activity.time ? parseTime(activity.time) : null,
        title: activity.title || activity.nome || 'Atividade',
        description: activity.description || activity.descricao || '',
        location_name: activity.locationName || activity.location_name || '',
        estimated_cost: Number(activity.estimatedCost) || Number(activity.estimated_cost) || 0,
        memories: []
      };
      localItineraries.push(dbAct);
    });
    
    // Append to local activities cache
    const existingItineraries = offlineSync.getCache<any[]>('itineraries', []);
    offlineSync.setCache('itineraries', [...localItineraries, ...existingItineraries]);
  }

  // 2.2 Reconcile remote if possible
  const isOnline = offlineSync.isOnline();
  let serverTrip = rawTrip;

  if (isOnline) {
    try {
      const { data: trip, error: tripError } = await supabase
        .from('trips')
        .insert([rawTrip])
        .select()
        .single();

      if (tripError) throw tripError;
      serverTrip = trip;

      if (localItineraries.length > 0) {
        // Prepare DB insertion payload (no 'memories' relation)
        const toInsert = localItineraries.map(it => {
          const { memories, ...clean } = it;
          return clean;
        });
        const { error: itinerariesError } = await supabase.from('itineraries').insert(toInsert);
        if (itinerariesError) throw itinerariesError;
      }
    } catch (err) {
      console.warn("Could not insert trip in online database, queueing offline change", err);
      // Queue offline creation
      offlineSync.addToQueue('create_trip', {
        id: tripId,
        coupleId,
        destination: rawTrip.destination,
        start_date: startDate,
        end_date: endDate,
        activities: plan.itinerary,
        clientTimestamp: Date.now()
      });
    }
  } else {
    // Client is offline, schedule for later sync
    offlineSync.addToQueue('create_trip', {
      id: tripId,
      coupleId,
      destination: rawTrip.destination,
      start_date: startDate,
      end_date: endDate,
      activities: plan.itinerary,
      clientTimestamp: Date.now()
    });
  }

  return serverTrip;
}

// 3. FETCH ITINERARIES
export async function fetchItineraries(tripId: string) {
  const isOnline = offlineSync.isOnline();
  let localItineraries = offlineSync.getCache<any[]>('itineraries', []);
  
  // Filter for this trip
  const tripSpecific = localItineraries.filter((it: any) => it.trip_id === tripId);

  if (isOnline) {
    try {
      const { data, error } = await supabase
        .from('itineraries')
        .select(`*, memories (*)`)
        .eq('trip_id', tripId)
        .order('day_number', { ascending: true })
        .order('activity_time', { ascending: true });
        
      if (!error && data) {
        // Refresh local cache for activities of this trip, keeping others undisturbed
        const otherTripsItins = localItineraries.filter((it: any) => it.trip_id !== tripId);
        
        const freshMapped = data.map((it: any) => ({
          id: it.id,
          trip_id: it.trip_id,
          day_number: it.day_number,
          activity_time: it.activity_time,
          title: it.title,
          description: it.description || '',
          location_name: it.location_name || '',
          estimated_cost: it.estimated_cost || 0,
          memories: it.memories || []
        }));

        offlineSync.setCache('itineraries', [...freshMapped, ...otherTripsItins]);
        return freshMapped;
      }
    } catch (err) {
      console.warn("fetchItineraries online fetch failed, using local cache database slice", err);
    }
  }

  return tripSpecific.map((it: any) => ({
    id: it.id,
    trip_id: it.trip_id,
    day_number: it.day_number || it.dayNumber || 1,
    activity_time: it.activity_time || null,
    title: it.title,
    description: it.description || '',
    location_name: it.location_name || it.locationName || '',
    estimated_cost: it.estimated_cost || it.estimatedCost || 0,
    memories: it.memories || []
  }));
}

// 4. FETCH TRIPS & LISTINGS
export async function fetchLatestTrip(coupleId: string) {
  const allTrips = await fetchTrips(coupleId);
  return allTrips.length > 0 ? allTrips[0] : null;
}

export async function fetchTrips(coupleId: string) {
  const isOnline = offlineSync.isOnline();
  let cachedTrips = offlineSync.getCache<any[]>('trips', []);

  if (isOnline) {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false });
        
      if (!error && data) {
        offlineSync.setCache('trips', data);
        cachedTrips = data;
      }
    } catch (err) {
      console.warn("fetchTrips server sync failed, falling back to cache", err);
    }
  }

  return cachedTrips.filter(t => t.couple_id === coupleId);
}

export async function fetchPlannedTrips(coupleId: string) {
  const trips = await fetchTrips(coupleId);
  return trips.filter(t => t.status === 'planejada' || !t.status);
}

export async function fetchCompletedTrips(coupleId: string) {
  const trips = await fetchTrips(coupleId);
  return trips.filter(t => t.status === 'concluida');
}

// 5. UPDATE AND MANAGE TRIPS

export async function updateTrip(tripId: string, destination: string) {
  // Update cache immediately
  const trips = offlineSync.getCache<any[]>('trips', []);
  const updatedTrips = trips.map(t => {
    if (t.id === tripId) {
      return { ...t, destination, updated_at: new Date().toISOString() };
    }
    return t;
  });
  offlineSync.setCache('trips', updatedTrips);

  const isOnline = offlineSync.isOnline();
  if (isOnline) {
    try {
      const { error } = await supabase.from('trips').update({ destination }).eq('id', tripId);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed updating trip online, queuing changes", err);
      offlineSync.addToQueue('update_trip', {
        tripId,
        destination,
        clientTimestamp: Date.now()
      });
    }
  } else {
    offlineSync.addToQueue('update_trip', {
      tripId,
      destination,
      clientTimestamp: Date.now()
    });
  }
}

export async function deleteTrip(tripId: string) {
  // Update cache instantly
  const trips = offlineSync.getCache<any[]>('trips', []);
  const filteredTrips = trips.filter(t => t.id !== tripId);
  offlineSync.setCache('trips', filteredTrips);

  // Filter out any itineraries associated with this deleted trip
  const cachedItins = offlineSync.getCache<any[]>('itineraries', []);
  const filteredItins = cachedItins.filter(it => it.trip_id !== tripId);
  offlineSync.setCache('itineraries', filteredItins);

  const isOnline = offlineSync.isOnline();
  if (isOnline) {
    try {
      const { error } = await supabase.from('trips').delete().eq('id', tripId);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed delete trip online, queuing changes", err);
      offlineSync.addToQueue('delete_trip', { tripId });
    }
  } else {
    offlineSync.addToQueue('delete_trip', { tripId });
  }
}

export async function markTripAsCompleted(tripId: string) {
  // Update cache
  const trips = offlineSync.getCache<any[]>('trips', []);
  const updatedTrips = trips.map(t => t.id === tripId ? { ...t, status: 'concluida' } : t);
  offlineSync.setCache('trips', updatedTrips);

  const isOnline = offlineSync.isOnline();
  if (isOnline) {
    try {
      const { error } = await supabase.from('trips').update({ status: 'concluida' }).eq('id', tripId);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed marking completed online, queuing", err);
      offlineSync.addToQueue('mark_completed_trip', { tripId });
    }
  } else {
    offlineSync.addToQueue('mark_completed_trip', { tripId });
  }
}

// 6. ITINERARY ITEM WRITING / CRUD

export async function createItineraryActivity(tripId: string, activity: any) {
  const actId = generateUUID();
  const dbRecord = {
    id: actId,
    trip_id: tripId,
    day_number: activity.dayNumber,
    activity_time: parseTime(activity.time),
    title: activity.title,
    description: activity.description || '',
    location_name: activity.locationName || '',
    estimated_cost: Number(activity.estimatedCost) || 0,
    memories: []
  };

  // Commit instantly to local Cache
  const cachedItins = offlineSync.getCache<any[]>('itineraries', []);
  offlineSync.setCache('itineraries', [dbRecord, ...cachedItins]);

  const isOnline = offlineSync.isOnline();
  if (isOnline) {
    try {
      // Remove memories object when writing to Supabase
      const { memories, ...toInsertClean } = dbRecord;
      const { data, error } = await supabase.from('itineraries').insert([toInsertClean]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn("Failed writing online activity, adding to cache queue", err);
      offlineSync.addToQueue('create_activity', {
        tripId,
        activity: {
          id: actId,
          dayNumber: activity.dayNumber,
          time: activity.time,
          title: activity.title,
          description: activity.description,
          locationName: activity.locationName,
          estimatedCost: activity.estimatedCost
        },
        clientTimestamp: Date.now()
      });
    }
  } else {
    offlineSync.addToQueue('create_activity', {
      tripId,
      activity: {
        id: actId,
        dayNumber: activity.dayNumber,
        time: activity.time,
        title: activity.title,
        description: activity.description,
        locationName: activity.locationName,
        estimatedCost: activity.estimatedCost
      },
      clientTimestamp: Date.now()
    });
  }

  return dbRecord;
}

export async function updateItineraryActivity(id: string, activity: any) {
  // Commit immediately to local cache
  const cachedItins = offlineSync.getCache<any[]>('itineraries', []);
  const updatedItins = cachedItins.map(it => {
    if (it.id === id) {
      return {
        ...it,
        day_number: activity.dayNumber !== undefined ? activity.dayNumber : it.day_number,
        title: activity.title !== undefined ? activity.title : it.title,
        description: activity.description !== undefined ? activity.description : it.description,
        location_name: activity.locationName !== undefined ? activity.locationName : it.location_name,
        estimated_cost: activity.estimatedCost !== undefined ? Number(activity.estimatedCost) : it.estimated_cost,
        activity_time: activity.time !== undefined ? parseTime(activity.time) : it.activity_time,
        updated_at: new Date().toISOString()
      };
    }
    return it;
  });
  offlineSync.setCache('itineraries', updatedItins);

  const isOnline = offlineSync.isOnline();
  if (isOnline) {
    try {
      const toUpdate: any = {
        day_number: activity.dayNumber,
        title: activity.title,
        description: activity.description,
        location_name: activity.locationName,
        estimated_cost: Number(activity.estimatedCost) || 0
      };
      if (activity.time !== undefined) {
        toUpdate.activity_time = parseTime(activity.time);
      }
      const { error } = await supabase.from('itineraries').update(toUpdate).eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed updating itinerary activity online, queueing offline", err);
      offlineSync.addToQueue('update_activity', {
        id,
        activity,
        clientTimestamp: Date.now()
      });
    }
  } else {
    offlineSync.addToQueue('update_activity', {
      id,
      activity,
      clientTimestamp: Date.now()
    });
  }
}

export async function deleteItineraryActivity(id: string) {
  // Commit to cache
  const cachedItins = offlineSync.getCache<any[]>('itineraries', []);
  const filteredItins = cachedItins.filter(it => it.id !== id);
  offlineSync.setCache('itineraries', filteredItins);

  const isOnline = offlineSync.isOnline();
  if (isOnline) {
    try {
      const { error } = await supabase.from('itineraries').delete().eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed deleting itinerary activity online, queueing offline", err);
      offlineSync.addToQueue('delete_activity', { id });
    }
  } else {
    offlineSync.addToQueue('delete_activity', { id });
  }
}

// 7. PROFILE EDTING WRAPPERS

export async function updateCoupleProfile(
  coupleId: string,
  partner1: { id: string; name: string; email?: string; avatar_url?: string },
  partner2: { id: string; name: string; email?: string; avatar_url?: string },
  establishedDate: string
) {
  // Commit immediately to local cache database for beautiful instantaneous feedback
  const cached = offlineSync.getCache<any>('couple', null);
  if (cached) {
    const freshData = {
      couple: { ...cached.couple, established_date: establishedDate },
      users: [
        { 
          ...cached.users[0], 
          name: partner1.name, 
          email: partner1.email ?? cached.users[0].email, 
          avatar_url: partner1.avatar_url ?? cached.users[0].avatar_url 
        },
        { 
          ...cached.users[1], 
          name: partner2.name, 
          email: partner2.email ?? cached.users[1].email, 
          avatar_url: partner2.avatar_url ?? cached.users[1].avatar_url 
        }
      ]
    };
    offlineSync.setCache('couple', freshData);
  }

  const isOnline = offlineSync.isOnline();
  const isFakeId = coupleId === 'couple-offline-id' || coupleId.includes('temp-');

  if (isOnline && !isFakeId) {
    try {
      const p1Updates: any = { name: partner1.name };
      if (partner1.email) p1Updates.email = partner1.email;
      if (partner1.avatar_url) p1Updates.avatar_url = partner1.avatar_url;
      const { error: p1Error } = await supabase.from('users').update(p1Updates).eq('id', partner1.id);
      if (p1Error) {
        console.error("Error updating User 1:", p1Error);
        throw p1Error;
      }

      const p2Updates: any = { name: partner2.name };
      if (partner2.email) p2Updates.email = partner2.email;
      if (partner2.avatar_url) p2Updates.avatar_url = partner2.avatar_url;
      const { error: p2Error } = await supabase.from('users').update(p2Updates).eq('id', partner2.id);
      if (p2Error) {
        console.error("Error updating User 2:", p2Error);
        throw p2Error;
      }

      const { error: coupleError } = await supabase.from('couples').update({ established_date: establishedDate }).eq('id', coupleId);
      if (coupleError) {
        console.error("Error updating Couple record:", coupleError);
        throw coupleError;
      }
    } catch (err) {
      console.warn("Failed updating profiles online, queueing offline", err);
      offlineSync.addToQueue('update_couple', {
        coupleId,
        partner1,
        partner2,
        establishedDate
      });
    }
  } else {
    offlineSync.addToQueue('update_couple', {
      coupleId,
      partner1,
      partner2,
      establishedDate
    });
  }

  return {
    establishedDate,
    partner1Name: partner1.name,
    partner2Name: partner2.name
  };
}

// 8. UPDATE TRIP SENSORY DETAILS (SPOTIFY THEME SONG / TIME CAPSULE LETTERS)
export async function updateTripSensory(
  tripId: string,
  payload: {
    theme_song_title?: string;
    theme_song_artist?: string;
    theme_song_spotify_id?: string | null;
    time_capsule_partner1_note?: string;
    time_capsule_partner2_note?: string;
  }
) {
  // Commit to local cache immediately
  const trips = offlineSync.getCache<any[]>('trips', []);
  const updatedTrips = trips.map(t => {
    if (t.id === tripId) {
      return { ...t, ...payload, updated_at: new Date().toISOString() };
    }
    return t;
  });
  offlineSync.setCache('trips', updatedTrips);

  const isOnline = offlineSync.isOnline();
  if (isOnline) {
    try {
      const { error } = await supabase.from('trips').update(payload).eq('id', tripId);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed updating trip sensory details online, queueing offline", err);
      offlineSync.addToQueue('update_sensory', { tripId, ...payload });
    }
  } else {
    offlineSync.addToQueue('update_sensory', { tripId, ...payload });
  }
}

