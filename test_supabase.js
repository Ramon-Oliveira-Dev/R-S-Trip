import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://hxjremssjjcdrhvqzzgm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4anJlbXNzampjZHJodnF6emdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4ODgxMzgsImV4cCI6MjA5NDQ2NDEzOH0.v-o4UUQPJRj5mw8yOhU_xqZgy60W2SwQN8XkGfMNveo';
const supabase = createClient(supabaseUrl, supabaseAnonKey);
async function run() {
  const { data: couples } = await supabase.from('couples').select('*').limit(1);
  const couple = couples[0];

  console.log("Creating trip...");
  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .insert([
      {
        couple_id: couple.id,
        destination: "Paris",
        start_date: "2026-06-01",
        end_date: "2026-06-05",
      }
    ])
    .select()
    .single();

  console.log("TRIP:", trip, tripError);

  if (trip) {
    console.log("Saving itinerary...");
    const { error: itinerariesError } = await supabase
      .from('itineraries')
      .insert([
        {
          trip_id: trip.id,
          day_number: 1,
          activity_time: "09:00:00",
          title: "Visit Eiffel Tower",
          description: "A trip to Paris is incomplete without this.",
          location_name: "Eiffel Tower",
          estimated_cost: 50
        }
      ]);
    console.log("ITINERARY ERROR:", itinerariesError);
  }
}
run();
