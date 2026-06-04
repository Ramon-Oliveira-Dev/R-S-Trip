import { createClient } from '@supabase/supabase-js';
import { saveTripPlan } from './src/services/trips.ts';

const supabaseUrl = 'https://hxjremssjjcdrhvqzzgm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4anJlbXNzampjZHJodnF6emdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4ODgxMzgsImV4cCI6MjA5NDQ2NDEzOH0.v-o4UUQPJRj5mw8yOhU_xqZgy60W2SwQN8XkGfMNveo';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  const { data: couples } = await supabase.from('couples').select('*').limit(1);
  if (!couples || couples.length === 0) {
    console.log("No couple found");
    return;
  }
  
  const plan = {
    destination: "Tokyo",
    days: 3,
    itinerary: [
      {
        dayNumber: 1,
        time: "10:00 AM",
        title: "Visit Temple",
        description: "A nice temple",
        locationName: "Asakusa",
        estimatedCost: 20
      }
    ]
  };

  try {
     console.log("Saving...");
     const r = await saveTripPlan(couples[0].id, plan, "2026-07-01", "2026-07-04");
     console.log("Success:", r);
  } catch(e) {
     console.error("Error:", e);
  }
}
run();
