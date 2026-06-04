import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://hxjremssjjcdrhvqzzgm.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4anJlbXNzampjZHJodnF6emdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4ODgxMzgsImV4cCI6MjA5NDQ2NDEzOH0.v-o4UUQPJRj5mw8yOhU_xqZgy60W2SwQN8XkGfMNveo');
async function run() {
  const { data: trips } = await supabase.from('trips').select('*').order('created_at', { ascending: false }).limit(2);
  console.log("TRIPS:", trips);
  if (trips && trips.length > 0) {
    const { data: itineraries } = await supabase.from('itineraries').select('*').eq('trip_id', trips[0].id);
    console.log("ITINERARIES FOR TRIP[0]:", itineraries);
  }
}
run();
