import { createClient } from '@supabase/supabase-js';
import { fetchItineraries } from './src/services/trips.ts';

const supabaseUrl = 'https://hxjremssjjcdrhvqzzgm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4anJlbXNzampjZHJodnF6emdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4ODgxMzgsImV4cCI6MjA5NDQ2NDEzOH0.v-o4UUQPJRj5mw8yOhU_xqZgy60W2SwQN8XkGfMNveo';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
   try {
      const trips = await supabase.from('trips').select('*').limit(1);
      if (trips.data.length > 0) {
         console.log(await fetchItineraries(trips.data[0].id));
      }
   } catch(e) {
      console.error(e);
   }
}
run();
