import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { Search, Globe, TrendingUp, MapPin, Star, ArrowRight, Sparkles, Filter, X } from 'lucide-react';
import { destinationAPI } from '../../services/api';
import Navbar from '../../components/landing/Navbar';
import { Link } from 'react-router-dom';
import { getDestinationImageUrl } from '../../utils/images';

const REGIONS = [
  { id: 'all', label: 'All Destinations' },
  { id: 'domestic', label: 'India' },
  { id: 'international', label: 'International' },
  { id: 'beach', label: 'Beach' },
  { id: 'mountains', label: 'Mountains' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'spiritual', label: 'Spiritual' },
  { id: 'luxury', label: 'Luxury' },
];

const ALL_DESTINATIONS = [
  // Domestic
  { _id: '1', name: 'Goa', country: 'India', region: 'domestic', tags: ['Beach', 'Nightlife', 'beach'], avgBudget: { budget: 12000, midRange: 20000, luxury: 45000 }, rating: 4.7, reviews: 2840, isTrending: true, duration: '3–5 days', desc: 'Sun, sand, and vibrant nightlife along India\'s most famous coastline.' },
  { _id: '2', name: 'Manali', country: 'India', region: 'domestic', tags: ['Adventure', 'Mountains', 'mountains'], avgBudget: { budget: 8000, midRange: 15000, luxury: 35000 }, rating: 4.8, reviews: 3120, isTrending: true, duration: '5–7 days', desc: 'Himalayan paradise with snow peaks, river rafting, and ancient temples.' },
  { _id: '3', name: 'Jaipur', country: 'India', region: 'domestic', tags: ['Culture', 'History'], avgBudget: { budget: 7000, midRange: 12000, luxury: 28000 }, rating: 4.6, reviews: 4200, isTrending: false, duration: '2–4 days', desc: 'The Pink City — royal palaces, colourful bazaars, and timeless forts.' },
  { _id: '4', name: 'Kerala', country: 'India', region: 'domestic', tags: ['Backwaters', 'Nature', 'beach'], avgBudget: { budget: 10000, midRange: 18000, luxury: 40000 }, rating: 4.9, reviews: 5600, isTrending: true, duration: '5–7 days', desc: 'God\'s own country — serene backwaters, spice gardens, and houseboats.' },
  { _id: '5', name: 'Varanasi', country: 'India', region: 'domestic', tags: ['Spiritual', 'Culture', 'spiritual'], avgBudget: { budget: 5000, midRange: 8000, luxury: 20000 }, rating: 4.5, reviews: 3800, isTrending: false, duration: '2–3 days', desc: 'The spiritual capital of India — Ganga ghats, ancient temples, and rituals.' },
  { _id: '6', name: 'Ladakh', country: 'India', region: 'domestic', tags: ['Adventure', 'Landscape', 'mountains', 'adventure'], avgBudget: { budget: 15000, midRange: 25000, luxury: 55000 }, rating: 4.9, reviews: 2900, isTrending: true, duration: '7–10 days', desc: 'Land of high passes — moonscapes, Buddhist monasteries, and Pangong Lake.' },
  { _id: '7', name: 'Rishikesh', country: 'India', region: 'domestic', tags: ['Adventure', 'Spiritual', 'spiritual', 'adventure'], avgBudget: { budget: 6000, midRange: 10000, luxury: 22000 }, rating: 4.7, reviews: 2100, isTrending: false, duration: '3–5 days', desc: 'Yoga capital of the world — river rafting, bungee, and ashram retreats.' },
  { _id: '8', name: 'Andaman', country: 'India', region: 'domestic', tags: ['Beach', 'Diving', 'beach'], avgBudget: { budget: 18000, midRange: 28000, luxury: 60000 }, rating: 4.8, reviews: 1900, isTrending: true, duration: '5–7 days', desc: 'Crystal waters, coral reefs, and pristine beaches in the Bay of Bengal.' },
  // International
  { _id: '9', name: 'Bali', country: 'Indonesia', region: 'international', tags: ['Beach', 'Culture', 'beach', 'luxury'], avgBudget: { budget: 30000, midRange: 55000, luxury: 120000 }, rating: 4.9, reviews: 8200, isTrending: true, duration: '7–10 days', desc: 'Island of the Gods — rice terraces, temple ceremonies, and surf breaks.' },
  { _id: '10', name: 'Bangkok', country: 'Thailand', region: 'international', tags: ['City', 'Food', 'Culture'], avgBudget: { budget: 25000, midRange: 45000, luxury: 95000 }, rating: 4.7, reviews: 6400, isTrending: true, duration: '5–7 days', desc: 'Dazzling temples, street food paradise, and electrifying nightlife.' },
  { _id: '11', name: 'Dubai', country: 'UAE', region: 'international', tags: ['Luxury', 'City', 'luxury'], avgBudget: { budget: 55000, midRange: 95000, luxury: 200000 }, rating: 4.8, reviews: 5100, isTrending: false, duration: '4–6 days', desc: 'Futuristic skyline, world-class shopping, and desert adventures.' },
  { _id: '12', name: 'Singapore', country: 'Singapore', region: 'international', tags: ['City', 'Food', 'Family'], avgBudget: { budget: 40000, midRange: 75000, luxury: 160000 }, rating: 4.8, reviews: 4300, isTrending: false, duration: '4–5 days', desc: 'City-state marvel — Marina Bay, Gardens by the Bay, and hawker culture.' },
  { _id: '13', name: 'Paris', country: 'France', region: 'international', tags: ['Romance', 'Culture', 'luxury'], avgBudget: { budget: 80000, midRange: 150000, luxury: 320000 }, rating: 4.9, reviews: 9800, isTrending: true, duration: '5–7 days', desc: 'The city of light and love — Eiffel Tower, Louvre, and Seine walks.' },
  { _id: '14', name: 'Tokyo', country: 'Japan', region: 'international', tags: ['City', 'Culture', 'Food'], avgBudget: { budget: 70000, midRange: 130000, luxury: 280000 }, rating: 4.9, reviews: 7600, isTrending: true, duration: '7–10 days', desc: 'Neon-lit streets, ancient temples, sushi bars, and Mount Fuji views.' },
];

const tagToRegion = { beach: 'beach', mountains: 'mountains', adventure: 'adventure', spiritual: 'spiritual', luxury: 'luxury' };

function filterByRegion(dests, region) {
  if (region === 'all') return dests;
  if (region === 'domestic') return dests.filter(d => d.country === 'India');
  if (region === 'international') return dests.filter(d => d.country !== 'India');
  return dests.filter(d => d.tags?.some(t => t.toLowerCase() === region));
}

const HERO_DESTINATIONS = [
  { name: 'Santorini', tagline: 'Europe\'s Most Romantic Island', img: 'photo-1570077188670-e3a8d69ac5ff' },
  { name: 'Ladakh', tagline: 'Land of High Passes', img: 'photo-1506905925346-21bda4d32df4' },
  { name: 'Bali', tagline: 'Island of the Gods', img: 'photo-1537996194471-e657df975ab4' },
];

export default function ExplorePage() {
  const [destinations] = useState(ALL_DESTINATIONS);
  const [search, setSearch] = useState('');
  const [activeRegion, setActiveRegion] = useState('all');
  const [heroIdx, setHeroIdx] = useState(0);
  const tabsRef = useRef(null);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);

  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % HERO_DESTINATIONS.length), 5000);
    return () => clearInterval(t);
  }, []);

  const filtered = filterByRegion(destinations, activeRegion)
    .filter(d => !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase()));

  const trending = destinations.filter(d => d.isTrending).slice(0, 4);
  const hero = HERO_DESTINATIONS[heroIdx];

  return (
    <div className="min-h-screen bg-[#060610] text-white overflow-x-hidden">
      <Navbar />

      {/* ── Hero ── */}
      <section ref={heroRef} className="relative h-[78vh] min-h-[520px] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={heroIdx}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0"
            style={{ y: heroY }}
          >
            <img
              src={`https://images.unsplash.com/${hero.img}?auto=format&fit=crop&w=1800&h=900&q=85`}
              alt={hero.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060610] via-[#060610]/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060610]/60 via-transparent to-transparent" />

        {/* Hero content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pt-16">
          <motion.div
            key={heroIdx + 'badge'}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80 text-xs font-medium mb-4"
          >
            <MapPin className="w-3 h-3 text-indigo-300" /> {hero.name} &nbsp;·&nbsp; {hero.tagline}
          </motion.div>
          <motion.h1
            key={heroIdx + 'h1'}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-4 drop-shadow-2xl"
          >
            Explore the <span className="gradient-text">World</span>
          </motion.h1>
          <motion.p
            key={heroIdx + 'p'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="text-white/70 text-lg max-w-lg mb-8"
          >
            Discover hand-picked destinations with AI-powered itineraries crafted just for you.
          </motion.p>

          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="w-full max-w-xl relative"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 z-10" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search destinations, countries..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl text-white placeholder-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.2)' }}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        </div>

        {/* Hero dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {HERO_DESTINATIONS.map((_, i) => (
            <button key={i} onClick={() => setHeroIdx(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === heroIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/30'}`} />
          ))}
        </div>
      </section>

      {/* ── Trending Picks ── */}
      <section className="px-6 py-12 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Trending Now</span>
            </div>
            <h2 className="text-2xl font-bold text-white">Most Popular Picks</h2>
          </div>
          <Link to="/signup" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {trending.map((dest, i) => (
            <TrendingCard key={dest._id} dest={dest} index={i} />
          ))}
        </div>
      </section>

      {/* ── All Destinations with tabs ── */}
      <section className="px-6 pb-20 max-w-7xl mx-auto">
        {/* Region tabs */}
        <div ref={tabsRef} className="flex items-center gap-1 overflow-x-auto pb-4 mb-8 scrollbar-hide">
          {REGIONS.map(r => (
            <motion.button
              key={r.id}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveRegion(r.id)}
              className={`flex-shrink-0 px-5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeRegion === r.id
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-glow'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5 border border-white/10'
              }`}
            >
              {r.label}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeRegion + search}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {filtered.map((dest, i) => (
              <DestinationCard key={dest._id} dest={dest} index={i} />
            ))}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Globe className="w-14 h-14 mx-auto mb-4 text-white/10" />
            <p className="text-white/40 text-lg font-medium">No destinations found for "{search}"</p>
            <button onClick={() => { setSearch(''); setActiveRegion('all'); }}
              className="mt-4 text-sm text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
              Clear filters
            </button>
          </motion.div>
        )}
      </section>

      {/* ── CTA Banner ── */}
      <section className="px-6 pb-20 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(139,92,246,0.15) 50%, rgba(168,85,247,0.1) 100%)', border: '1px solid rgba(99,102,241,0.25)' }}
        >
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 p-8 md:p-12">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">AI-Powered</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">Ready to plan your dream trip?</h3>
              <p className="text-white/50 max-w-lg">Generate a complete day-by-day itinerary for any destination in under 30 seconds.</p>
            </div>
            <Link to="/signup" className="flex-shrink-0">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-7 py-3.5 rounded-2xl shadow-glow hover:shadow-glow-lg transition-all whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                Start Planning Free
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

function TrendingCard({ dest, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -5 }}
      className="group relative rounded-2xl overflow-hidden cursor-pointer"
      style={{ aspectRatio: '3/4' }}
    >
      <img
        src={dest.coverImage || getDestinationImageUrl(dest.name, 500, 650)}
        alt={dest.name}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

      {/* Trending badge */}
      <div className="absolute top-3 left-3 flex items-center gap-1 bg-amber-500/90 backdrop-blur-sm text-black text-[10px] font-bold px-2.5 py-1 rounded-full">
        <TrendingUp className="w-2.5 h-2.5" /> Trending
      </div>

      {/* Rating */}
      <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-[11px] font-semibold px-2 py-1 rounded-full">
        <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {dest.rating}
      </div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="text-lg font-bold text-white mb-0.5">{dest.name}</h3>
        <p className="text-xs text-white/60 flex items-center gap-1 mb-2">
          <MapPin className="w-3 h-3" /> {dest.country} · {dest.duration}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-white/50">From <span className="text-white font-semibold text-sm">₹{dest.avgBudget.budget.toLocaleString()}</span></span>
          <Link to="/signup">
            <motion.span
              whileHover={{ x: 2 }}
              className="text-[11px] bg-indigo-500/80 hover:bg-indigo-500 text-white px-3 py-1 rounded-lg font-medium transition-colors"
            >
              Plan trip →
            </motion.span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

function DestinationCard({ dest, index }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4) }}
      whileHover={{ y: -4 }}
      className="group rounded-2xl overflow-hidden cursor-pointer border border-white/[0.07] hover:border-indigo-500/30 transition-all duration-300"
      style={{ background: 'rgba(255,255,255,0.03)' }}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        {!imgError ? (
          <img
            src={dest.coverImage || getDestinationImageUrl(dest.name, 600, 380)}
            alt={dest.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
            onError={() => setImgError(true)}
            style={{ transform: 'scale(1)', transition: 'transform 0.5s ease' }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-900/40 to-purple-900/30 flex items-center justify-center">
            <Globe className="w-12 h-12 text-indigo-400/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        {/* Country badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white/80 text-[10px] font-medium px-2 py-1 rounded-lg">
          <MapPin className="w-2.5 h-2.5" /> {dest.country}
        </div>

        {dest.isTrending && (
          <div className="absolute top-3 right-3 bg-amber-400/90 text-black text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <TrendingUp className="w-2 h-2" /> HOT
          </div>
        )}

        {/* Duration overlay */}
        <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white/80 text-[10px] px-2 py-0.5 rounded-lg">
          {dest.duration}
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-bold text-white text-[15px] group-hover:text-indigo-300 transition-colors">{dest.name}</h3>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs text-white/70 font-medium">{dest.rating}</span>
            <span className="text-[10px] text-white/30">({(dest.reviews / 1000).toFixed(1)}k)</span>
          </div>
        </div>

        <p className="text-xs text-white/40 leading-relaxed mb-3 line-clamp-2">{dest.desc}</p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {dest.tags.filter(t => !['beach','mountains','adventure','spiritual','luxury'].includes(t)).slice(0, 3).map(tag => (
            <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full border border-white/10 text-white/40">{tag}</span>
          ))}
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
          <div>
            <p className="text-[10px] text-white/30 mb-0.5">Packages from</p>
            <p className="text-white font-bold text-sm">₹{dest.avgBudget.budget.toLocaleString()}</p>
          </div>
          <Link to="/signup">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="text-xs bg-gradient-to-r from-indigo-500/80 to-purple-600/80 hover:from-indigo-500 hover:to-purple-600 text-white px-3.5 py-1.5 rounded-xl font-medium transition-all"
            >
              Plan →
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
