import { generateTripItinerary } from './src/services/gemini.ts';

async function run() {
   const plan = await generateTripItinerary({
        destination: "Curitiba",
        days: 2,
   });
   console.log(JSON.stringify(plan, null, 2));
}
run();
