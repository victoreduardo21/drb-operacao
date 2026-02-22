import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LogisticsData } from '../types';
import { Search, Truck, Building2, MapPin, X } from 'lucide-react';

interface MapProps {
  data: LogisticsData;
}

export default function Map({ data }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const hasFitBounds = useRef(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    // Center on Santos/SP
    mapInstance.current = L.map(mapRef.current).setView([-23.94, -46.33], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(mapInstance.current);

    // Fix for default marker icons in Leaflet with Vite
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current) return;

    // Clear existing layers (except tile layer)
    mapInstance.current.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Circle) {
        mapInstance.current?.removeLayer(layer);
      }
    });
    markersRef.current = {};

    // Add Terminals
    const terminalMarkers: L.Marker[] = [];
    data.terminals.forEach((terminal) => {
      L.circle([terminal.lat, terminal.lng], {
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 0.1,
        radius: terminal.radius * 1000 // km to meters
      }).addTo(mapInstance.current!);

      const marker = L.marker([terminal.lat, terminal.lng], {
        icon: L.divIcon({
          className: 'custom-div-icon',
          html: `<div class="w-6 h-6 bg-blue-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-[10px] text-white font-bold">T</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      }).addTo(mapInstance.current!)
        .bindPopup(`<b>Terminal:</b> ${terminal.name}<br><b>Cidade:</b> ${terminal.city}`);
      
      markersRef.current[`terminal-${terminal.id}`] = marker;
      terminalMarkers.push(marker);
    });

    // Fit bounds if there are terminals and we haven't done it yet
    if (terminalMarkers.length > 0 && !hasFitBounds.current) {
      const group = L.featureGroup(terminalMarkers);
      mapInstance.current.fitBounds(group.getBounds(), { padding: [50, 50] });
      hasFitBounds.current = true;
    }

    // Add Drivers
    data.drivers.forEach((driver) => {
      const color = driver.status === 'Livre' ? 'bg-emerald-500' : 'bg-amber-500';
      const marker = L.marker([driver.currentLat, driver.currentLng], {
        icon: L.divIcon({
          className: 'custom-div-icon',
          html: `<div class="w-8 h-8 ${color} rounded-lg border-2 border-white shadow-xl flex items-center justify-center text-[10px] text-white font-bold flex-col leading-none">
            <span>${driver.plate}</span>
          </div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        })
      }).addTo(mapInstance.current!)
        .bindPopup(`<b>Motorista:</b> ${driver.name}<br><b>Placa:</b> ${driver.plate}<br><b>Status:</b> ${driver.status}`);
      
      markersRef.current[`driver-${driver.id}`] = marker;
    });

  }, [data]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    const terminalResults = data.terminals
      .filter(t => t.name.toLowerCase().includes(query.toLowerCase()))
      .map(t => ({ ...t, type: 'terminal', icon: Building2 }));

    const driverResults = data.drivers
      .filter(d => d.plate.toLowerCase().includes(query.toLowerCase()) || d.name.toLowerCase().includes(query.toLowerCase()))
      .map(d => ({ ...d, type: 'driver', icon: Truck, lat: d.currentLat, lng: d.currentLng, name: d.plate }));

    setSearchResults([...terminalResults, ...driverResults]);
    setShowResults(true);
  };

  const goToLocation = (result: any) => {
    if (!mapInstance.current) return;
    
    mapInstance.current.flyTo([result.lat, result.lng], 16, {
      duration: 1.5
    });

    const markerId = `${result.type}-${result.id}`;
    const marker = markersRef.current[markerId];
    if (marker) {
      setTimeout(() => {
        marker.openPopup();
      }, 1600);
    }

    setShowResults(false);
    setSearchQuery(result.name);
  };

  return (
    <div className="h-full w-full rounded-3xl overflow-hidden border border-slate-200 shadow-sm relative flex flex-col">
      {/* Search Bar */}
      <div className="absolute top-4 left-4 z-[1000] w-72">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Buscar placa ou terminal..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
            className="w-full pl-10 pr-10 py-2.5 bg-white/95 backdrop-blur border border-slate-200 rounded-2xl shadow-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
          {searchQuery && (
            <button 
              onClick={() => { setSearchQuery(''); setSearchResults([]); setShowResults(false); }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <div className="mt-2 bg-white/95 backdrop-blur border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-64 overflow-y-auto custom-scrollbar">
            {searchResults.map((result, idx) => (
              <button
                key={`${result.type}-${result.id}`}
                onClick={() => goToLocation(result)}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-blue-50 transition-colors border-b border-slate-100 last:border-0 text-left"
              >
                <div className={`p-1.5 rounded-lg ${result.type === 'terminal' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                  <result.icon size={14} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{result.name}</p>
                  <p className="text-[10px] text-slate-500">{result.type === 'terminal' ? result.city : result.name}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div ref={mapRef} className="h-full w-full z-0" />

      {/* Legend */}
      <div className="absolute bottom-4 right-4 z-10 bg-white/90 backdrop-blur p-3 rounded-2xl shadow-lg border border-slate-200 space-y-2">
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Legenda</h4>
        <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
          <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
          <span>Terminal</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
          <span>Motorista Livre</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
          <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
          <span>Motorista Ocupado</span>
        </div>
      </div>
    </div>
  );
}
