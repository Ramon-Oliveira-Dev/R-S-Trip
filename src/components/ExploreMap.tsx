import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon path issues in React
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

export function ExploreMap({
  destination,
  activities
}: {
  destination: string;
  activities: any[];
}) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.FeatureGroup | null>(null);
  const [center, setCenter] = useState<[number, number] | null>(null);

  // 1. Get destination coordinates when destination changes
  useEffect(() => {
    if (!destination) return;

    let active = true;
    fetch(`/api/geocode?q=${encodeURIComponent(destination)}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0 && active) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          setCenter([lat, lon]);
        }
      })
      .catch(err => {
        console.error("Error finding destination via Nominatim:", err);
      });

    return () => {
      active = false;
    };
  }, [destination]);

  // 2. Initialize or reinitialize L.Map instance on center change
  useEffect(() => {
    if (!mapContainerRef.current || !center) return;

    // Destroy previous map instance if exists
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
    }).setView(center, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    const markersLayer = L.featureGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [center]);

  // 3. Render and update activities as markers
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer || !activities || activities.length === 0 || !center) return;

    // Clean up older layers
    markersLayer.clearLayers();

    let active = true;

    const loadMarkers = async () => {
      for (const act of activities) {
        if (!act.locationName || !active) continue;

        try {
          const res = await fetch(`/api/geocode?q=${encodeURIComponent(act.locationName + ' ' + destination)}`);
          const data = await res.json();

          if (data && data.length > 0 && active) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            const marker = L.marker([lat, lon])
              .bindPopup(`
                <div class="font-sans text-slate-800 p-1">
                  <strong class="block mb-1 text-sm font-semibold">${act.locationName}</strong>
                  <span class="text-xs text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">${act.tags?.[0] || 'Atividade'}</span>
                </div>
              `);
            markersLayer.addLayer(marker);
          }
        } catch (e) {
          console.error("Error finding place location for map:", e);
        }
        
        // Brief sleep to respect geocoding limits
        await new Promise(r => setTimeout(r, 1000));
      }
      
      // Auto-fit bounds if we have markers
      if (active && markersLayer.getLayers().length > 0) {
        map.fitBounds(markersLayer.getBounds(), { padding: [40, 40] });
      }
    };

    loadMarkers();

    return () => {
      active = false;
    };
  }, [activities, destination, center]);

  return (
    <div className="w-full h-full min-h-[400px] rounded-3xl overflow-hidden glass-panel border border-white/10 relative z-0">
      {center ? (
        <div ref={mapContainerRef} className="w-full h-full" style={{ height: '100%', width: '100%', zIndex: 1 }} />
      ) : (
        <div className="flex items-center justify-center w-full h-full text-slate-400">
          Carregando mapa...
        </div>
      )}
    </div>
  );
}
