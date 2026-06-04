import express from "express";
import path from "path";
import fs from "fs";
import Groq from "groq-sdk";

// Initialize the API using the standard environment variable
const apiKey = process.env.GROQ_API_KEY;
const groq = apiKey ? new Groq({ apiKey }) : null;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI Itinerary Generation Endpoint
  app.post("/api/itinerary", async (req, res) => {
    if (!apiKey || !groq) {
      return res.status(401).json({ error: 'A variável de ambiente GROQ_API_KEY não está configurada no servidor.' });
    }

    const input = req.body;
    const systemInstruction = `Você é um especialista em planejamento de viagens focado em casais. Você deve gerar um roteiro de viagem altamente detalhado e personalizado no idioma Português (Brasil).
Sua resposta DEVE ser exclusivamente um objeto JSON válido correspondente ao schema solicitado. NÃO INCLUA NENHUM TEXTO FORA DO JSON.
REGRAS IMPORTANTES:
1. O idioma de toda a resposta (títulos, descrições, tags) deve ser o Português.
2. O cronograma ('itinerary') DEVE estar estritamente ordenado por 'dayNumber' (dia 1, 2, 3...) e dentro de cada dia, ordenado cronologicamente por 'time' (ex: 08:00, 10:30, 14:00, etc).
3. Use o formato militar para as horas (ex: 08:00, 14:30) para facilitar a ordenação.
4. Inclua a duração aproximada ('duration') para cada atividade e tags relevantes para identificação rápida (ex: Restaurante, Passeio, Romântico, Natureza).
5. TODOS OS DESTINOS DEVEM SER NO BRASIL. Só crie roteiros para cidades e estados brasileiros. Se o destino pedido não for no Brasil, altere graciosamente o roteiro para um destino similar no Brasil ou informe no "summary" que adaptou a viagem para o Brasil.
O JSON deve ter exatamente estas chaves: "destination" (string), "summary" (string), "itinerary" (array de objetos). Onde cada objeto "itinerary" contem: "dayNumber" (integer), "time" (string), "duration" (string), "title" (string), "description" (string), "locationName" (string), "estimatedCost" (number), "tags" (array de strings).`;

    const prompt = `
      Crie um roteiro de viagem personalizado no Brasil para o casal ${input.coupleName || 'o casal'} em JSON com base nos seguintes parâmetros:
      - Destino: ${input.destination}
      - Duração: ${input.days} dias (de ${input.startDate || 'A definir'} a ${input.endDate || 'A definir'})
      ${input.arrivalTime ? `- Horário Previsto de Chegada (Dia 1): ${input.arrivalTime}` : ''}
      ${input.departureTime ? `- Horário Previsto de Partida (Último dia): ${input.departureTime}` : ''}
      ${input.transportMode ? `- Meio de Transporte até o destino: ${input.transportMode}` : ''}
      - Orçamento: ${input.budget}
      - Vibe/Estilo do Casal: ${input.coupleStyle}
      ${input.interests ? `- Interesses/Restrições Especiais: ${input.interests}` : ''}
      - Ritmo da Viagem: ${input.pace || 'Equilibrado'}
      - Tipo de Hospedagem Preferida: ${input.accommodation || 'Flexível'}
      ${input.definedAccommodation ? `- HOSPEDAGEM JÁ DEFINIDA: O casal já tem reserva no local: "${input.definedAccommodation}". Por favor, use este local como base (ponto de partida/chegada) do roteiro.` : ''}
    `;

    try {
      let chatCompletion;
      let retries = 3;
      let currentTry = 0;
      
      while (currentTry < retries) {
        try {
          chatCompletion = await groq.chat.completions.create({
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: prompt }
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            response_format: { type: "json_object" }
          });
          break; // Sucesso, sai do loop
        } catch (error: any) {
          currentTry++;
          if (error?.status === 429 || error?.status === 503 || error?.message?.includes("429") || error?.message?.includes("503")) {
            if (currentTry === retries) throw error;
            console.warn(`Groq API rate limit or error, retrying (${currentTry}/${retries}) in ${currentTry * 2}s...`);
            await new Promise(resolve => setTimeout(resolve, currentTry * 2000));
          } else {
            throw error;
          }
        }
      }

      let jsonStr = chatCompletion?.choices?.[0]?.message?.content?.trim() || "{}";
      if (jsonStr.startsWith('```json')) {
        jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');
      } else if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```\n?/, '').replace(/\n?```$/, '');
      }
      try {
        const data = JSON.parse(jsonStr);
        if (Array.isArray(data)) {
           res.json({ destination: input.destination, summary: 'Roteiro gerado pela IA', itinerary: data });
        } else if (data.itinerary && Array.isArray(data.itinerary)) {
           res.json(data);
        } else if (data.roteiro && Array.isArray(data.roteiro)) {
           res.json({ destination: input.destination, summary: data.summary || '', itinerary: data.roteiro });
        } else {
           res.json({ destination: input.destination, summary: '', itinerary: [data] });
        }
      } catch (err) {
        console.error("Failed to parse Groq API response as JSON.", jsonStr);
        res.status(500).json({ error: "Falha ao analisar o roteiro retornado. Tente novamente." });
      }
    } catch (error: any) {
      console.error("Groq API Error:", error);
      res.status(500).json({ error: `O modelo de Inteligência Artificial falhou ou atingiu o limite de consultas. Por favor, aguarde uns segundos e tente de novo. (${error.message || 'Erro desconhecido'})` });
    }
  });

  // AI Places Generation Endpoint
  app.get("/api/places", async (req, res) => {
    if (!apiKey || !groq) {
      return res.json([]);
    }

    const destination = req.query.destination as string;
    if (!destination) return res.json([]);
    
    const systemInstruction = `Retorne a resposta EXCLUSIVAMENTE em formato JSON com a chave "places" contendo um array de objetos. Não inclua nenhum outro texto.
O schema de cada objeto no array deve ser:
{
  "name": "Nome do Local",
  "rating": 4.8,
  "reviews": "12.4k avaliações",
  "description": "Uma breve descrição atraente sobre o lugar em uma ou duas frases.",
  "category": "Categoria do local (ex: Parque, Museu, Restaurante)"
}`;

    const prompt = `Agi como um guia turístico local. Sugira 4 lugares incríveis e imperdíveis para visitar em "${destination}".`;

    try {
      let chatCompletion;
      let retries = 3;
      let currentTry = 0;

      while (currentTry < retries) {
        try {
          chatCompletion = await groq.chat.completions.create({
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: prompt }
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            response_format: { type: "json_object" }
          });
          break; // Sucesso, sai do loop
        } catch (error: any) {
          currentTry++;
          if (error?.status === 429 || error?.status === 503 || error?.message?.includes("429") || error?.message?.includes("503")) {
            if (currentTry === retries) throw error;
            console.warn(`Groq API rate limit error in /api/places, retrying (${currentTry}/${retries}) in ${currentTry * 2}s...`);
            await new Promise(resolve => setTimeout(resolve, currentTry * 2000));
          } else {
            throw error;
          }
        }
      }

      let jsonStr = chatCompletion?.choices?.[0]?.message?.content?.trim() || '{"places":[]}';
      if (jsonStr.startsWith('```json')) {
        jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');
      } else if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```\n?/, '').replace(/\n?```$/, '');
      }
      let data;
      try {
        const parsed = JSON.parse(jsonStr);
        data = parsed.places || parsed;
      } catch {
        data = [];
      }
      res.json(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error("Groq API Error fetching places:", error);
      res.status(500).json({ error: `O modelo de Inteligência Artificial falhou. Por favor, aguarde uns segundos e tente de novo. (${error.message || 'Erro desconhecido'})` });
    }
  });

  // Geocoding Proxy using Photon Komoot (Nominatim Open Source)
  const geocodeCache = new Map<string, { data: any, timestamp: number }>();

  app.get("/api/geocode", async (req, res) => {
    try {
      const q = req.query.q as string;
      if (!q) {
        res.status(400).json({ error: "Missing query parameter 'q'" });
        return;
      }
      
      const cacheKey = q.toLowerCase();
      const cached = geocodeCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < 24 * 60 * 60 * 1000) {
        return res.json(cached.data);
      }

      // Fetch from Photon API
      const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5`);
      
      if (!response.ok) {
         throw new Error(`Geocoding API Error: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      
      // Map Photon results to expected Nominatim format for frontend
      const formattedResults = (data.features || []).map((feature: any) => {
        const props = feature.properties;
        const coords = feature.geometry.coordinates; // [lon, lat]
        
        let displayName = props.name || '';
        if (props.city && props.city !== props.name) displayName += `, ${props.city}`;
        if (props.state) displayName += `, ${props.state}`;
        if (props.country) displayName += `, ${props.country}`;
        
        return {
          display_name: displayName,
          lat: coords[1].toString(),
          lon: coords[0].toString()
        };
      });
      
      geocodeCache.set(cacheKey, { data: formattedResults, timestamp: Date.now() });
      res.json(formattedResults);
    } catch (error: any) {
      console.error("Geocode proxy error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development or static serving for production
  const distPath = path.join(process.cwd(), 'dist');
  const isProduction = process.env.NODE_ENV === "production";

  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } catch (e) {
      console.error("Failed to start Vite dev server, falling back to static build if available:", e);
      if (fs.existsSync(distPath)) {
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
          res.sendFile(path.join(distPath, 'index.html'));
        });
      } else {
        app.use((req, res) => {
          res.status(500).send("Vite dev server failed to start, and no static production build is available.");
        });
      }
    }
  } else {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

