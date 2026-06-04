// The structure of the trip details we want the AI to generate
export interface TripInput {
  destination: string;
  days: number;
  startDate?: string;
  endDate?: string;
  arrivalTime?: string;
  departureTime?: string;
  transportMode?: string;
  interests?: string;
  budget: string;
  coupleStyle: string;
  pace?: string;
  accommodation?: string;
  definedAccommodation?: string;
  coupleName?: string;
}

export interface ItineraryActivity {
  dayNumber: number;
  time: string;
  duration: string;
  title: string;
  description: string;
  locationName: string;
  estimatedCost: number;
  tags: string[];
}

export interface TripPlan {
  destination: string;
  summary: string;
  itinerary: ItineraryActivity[];
}

/**
 * Calls the backend API to generate a rich, personalized trip plan.
 */
export async function fetchRealPlaces(destination: string): Promise<any[]> {
  try {
    const res = await fetch(`/api/places?destination=${encodeURIComponent(destination)}`);
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${res.status}`);
    }
    return await res.json();
  } catch (error: any) {
    console.error("Error fetching places:", error);
    throw new Error(`Erro ao buscar locais: ${error.message}`);
  }
}

export async function generateTripItinerary(input: TripInput): Promise<TripPlan> {
  try {
    const res = await fetch('/api/itinerary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input)
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${res.status}`);
    }

    const data = await res.json();
    if (!data.itinerary) data.itinerary = [];
    return data;
  } catch (error: any) {
    console.error("Error generating trip itinerary:", error);
    throw new Error(`Erro ao gerar roteiro: ${error.message}`);
  }
}
