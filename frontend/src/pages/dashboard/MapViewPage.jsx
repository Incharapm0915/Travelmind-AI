import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Star, Clock, Wallet, Globe, Loader2, X, Navigation, Info } from 'lucide-react';
import { tripAPI } from '../../services/api';

// Dynamically load Leaflet to avoid SSR issues
let L = null;

async function loadLeaflet() {
  if (L) return L;
  const mod = await import('leaflet');
  L = mod.default;
  // Inject leaflet CSS
  if (!document.getElementById('leaflet-css')) {
    const link = document.createElement('link');
    link.id = 'leaflet-css';
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
  }
  // Fix default marker icon paths
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
  return L;
}

async function geocode(place) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(place)}&format=json&limit=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    if (data[0]) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
  } catch {}
  return null;
}

function PlaceCard({ place, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="glass-card rounded-2xl border border-white/10 overflow-hidden w-72 shadow-2xl"
    >
      <div className="h-28 bg-gradient-to-br from-indigo-900/60 to-purple-900/40 flex items-center justify-center relative">
        <MapPin className="w-10 h-10 text-indigo-400/60" />
        <button onClick={onClose} className="absolute top-2.5 right-2.5 p-1 text-white/40 hover:text-white bg-black/30 rounded-lg transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-white text-sm mb-1">{place.title}</h3>
        {place.location && <p className="text-xs text-indigo-400 mb-2 flex items-center gap-1"><MapPin className="w-3 h-3" />{place.location}</p>}
        {place.description && <p className="text-xs text-white/50 mb-3 leading-relaxed line-clamp-3">{place.description}</p>}
        <div className="flex flex-wrap gap-2 text-xs">
          {place.rating && (
            <span className="flex items-center gap-1 text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
              <Star className="w-3 h-3 fill-amber-400" /> {place.rating}
            </span>
          )}
          {place.duration && (
            <span className="flex items-center gap-1 text-white/40 bg-white/5 px-2 py-0.5 rounded-full">
              <Clock className="w-3 h-3" /> {place.duration}
            </span>
          )}
          {place.cost > 0 && (
            <span className="flex items-center gap-1 text-indigo-400 bg-indigo-400/10 px-2 py-0.5 rounded-full">
              <Wallet className="w-3 h-3" /> ₹{place.cost?.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function MapViewPage() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState('');
  const [fullTrip, setFullTrip] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tripLoading, setTripLoading] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    tripAPI.getUserTrips().then(data => {
      setTrips(data.trips || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Fetch full trip (with itinerary) when selection changes
  useEffect(() => {
    if (!selectedTrip) { setFullTrip(null); return; }
    setTripLoading(true);
    tripAPI.getTripById(selectedTrip)
      .then(data => setFullTrip(data.trip || null))
      .catch(() => setFullTrip(null))
      .finally(() => setTripLoading(false));
  }, [selectedTrip]);

  // Init map once
  useEffect(() => {
    let destroyed = false;
    (async () => {
      const leaflet = await loadLeaflet();
      if (destroyed || !mapContainerRef.current || mapRef.current) return;

      mapRef.current = leaflet.map(mapContainerRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        zoomControl: false,
      });

      leaflet.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap contributors © CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(mapRef.current);

      leaflet.control.zoom({ position: 'topright' }).addTo(mapRef.current);
      setMapReady(true);
    })();

    return () => {
      destroyed = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers when fullTrip loads
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;

    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    if (!fullTrip) return;

    (async () => {
      const leaflet = await loadLeaflet();
      setGeocoding(true);

      // Geocode destination
      let destCoords = fullTrip.destinationCoordinates
        ? { lat: fullTrip.destinationCoordinates.lat, lng: fullTrip.destinationCoordinates.lng }
        : await geocode(fullTrip.destination);

      if (destCoords && mapRef.current) {
        const destIcon = leaflet.divIcon({
          html: `<div style="width:16px;height:16px;background:#6366f1;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 4px rgba(99,102,241,0.3)"></div>`,
          className: '',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        const marker = leaflet.marker([destCoords.lat, destCoords.lng], { icon: destIcon })
          .addTo(mapRef.current)
          .bindPopup(`<div style="font-weight:700;color:#1e1b4b;font-size:13px">${fullTrip.destination}</div><div style="color:#555;font-size:11px">${fullTrip.title}</div>`);
        markersRef.current.push(marker);
        mapRef.current.flyTo([destCoords.lat, destCoords.lng], 10, { duration: 1.5 });
      }

      // Activity markers with coordinates
      const acts = (fullTrip.itinerary || [])
        .flatMap(day => Object.values(day.sections || {}).flat())
        .filter(a => a.coordinates);

      const actIcon = leaflet.divIcon({
        html: `<div style="width:10px;height:10px;background:#a78bfa;border:2px solid #fff;border-radius:50%;"></div>`,
        className: '',
        iconSize: [10, 10],
        iconAnchor: [5, 5],
      });

      acts.slice(0, 30).forEach(a => {
        if (!mapRef.current) return;
        const m = leaflet.marker([a.coordinates.lat, a.coordinates.lng], { icon: actIcon })
          .addTo(mapRef.current)
          .on('click', () => setSelectedPlace({ title: a.title, description: a.description, location: a.location, rating: a.rating, duration: a.duration, cost: a.estimatedCost }));
        markersRef.current.push(m);
      });

      setGeocoding(false);
    })();
  }, [fullTrip, mapReady]);

  const activities = fullTrip
    ? (fullTrip.itinerary || []).flatMap(day =>
        Object.values(day.sections || {}).flat().map(a => ({ ...a, period: Object.keys(day.sections || {}).find(k => day.sections[k].includes(a)) }))
      )
    : [];

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-80 flex flex-col glass-dark border-r border-white/[0.05] p-4 gap-3 overflow-hidden">
        <div>
          <h2 className="text-sm font-semibold text-white mb-0.5">Interactive Map</h2>
          <p className="text-xs text-white/40">Explore your trip destinations</p>
        </div>

        <select
          value={selectedTrip}
          onChange={e => { setSelectedTrip(e.target.value); setSelectedPlace(null); }}
          className="input-field text-sm"
          style={{ colorScheme: 'dark' }}
        >
          <option value="">Select a trip to explore</option>
          {trips.map(t => <option key={t._id} value={t._id}>{t.destination} — {t.title}</option>)}
        </select>

        <div className="flex-1 overflow-y-auto space-y-1.5">
          {selectedTrip ? (
            <>
              <p className="text-[10px] text-white/30 font-semibold uppercase tracking-wider mb-2">Activities</p>
              {(tripLoading || geocoding) && (
                <div className="flex items-center gap-2 py-3 text-xs text-white/30">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> {tripLoading ? 'Loading itinerary…' : 'Locating on map…'}
                </div>
              )}
              {activities.length === 0 && !tripLoading && !geocoding && (
                <div className="text-center py-6 px-2">
                  <Info className="w-7 h-7 text-white/10 mx-auto mb-2" />
                  <p className="text-xs text-white/20">No activities found.<br />Generate an AI itinerary to populate the map.</p>
                </div>
              )}
              {activities.map((a, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.4) }}
                  onClick={() => setSelectedPlace({ title: a.title, description: a.description, location: a.location, rating: a.rating, duration: a.duration, cost: a.estimatedCost })}
                  className="w-full flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-white/5 transition-all text-left"
                >
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-white/80 truncate">{a.title}</p>
                    <p className="text-[10px] text-white/30 truncate">{a.location || a.period || '—'}</p>
                  </div>
                </motion.button>
              ))}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <Globe className="w-8 h-8 text-white/20" />
              <p className="text-xs text-white/30 text-center">Select a trip to see<br />your destinations on the map</p>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-white/5">
          <p className="text-[10px] text-white/20 flex items-center gap-1">
            <Navigation className="w-3 h-3" /> Powered by OpenStreetMap
          </p>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#080810] z-10">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          </div>
        )}
        <div ref={mapContainerRef} className="w-full h-full" style={{ background: '#0d0d1a' }} />

        <div className="absolute bottom-6 right-6 z-[1000]">
          <AnimatePresence>
            {selectedPlace && (
              <PlaceCard place={selectedPlace} onClose={() => setSelectedPlace(null)} />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
