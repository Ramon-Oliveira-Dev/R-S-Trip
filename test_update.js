import { createClient } from '@supabase/supabase-js';
import { updateItineraryActivity, fetchItineraries } from './src/services/trips.ts';

const supabaseUrl = 'https://hxjremssjjcdrhvqzzgm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4anJlbXNzampjZHJodnF6emdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4ODgxMzgsImV4cCI6MjA5NDQ2NDEzOH0.v-o4UUQPJRj5mw8yOhU_xqZgy60W2SwQN8XkGfMNveo';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
   try {
      const trips = await supabase.from('trips').select('*').limit(1);
      if (trips.data.length > 0) {
         const items = await fetchItineraries(trips.data[0].id);
         if (items.length > 0) {
            console.log("Updating item", items[0].id);
            await updateItineraryActivity(items[0].id, {
                dayNumber: items[0].day_number,
                title: items[0].title + " MODIFIED",
                description: items[0].description,
                locationName: items[0].location_name,
                estimatedCost: items[0].estimated_cost,
                time: items[0].activity_time
            });
            console.log("Success");
         }
      }
   } catch(e) {
      console.error(e);
   }
}
run();
