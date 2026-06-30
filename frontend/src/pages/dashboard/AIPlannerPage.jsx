import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Globe, Wallet, Calendar, Users, Tag, ChevronDown,
  RefreshCw, Save, Download, MapPin, Clock, Star, ArrowRight,
  Loader2, Sun, Coffee, Sunset, Moon, ChevronRight
} from 'lucide-react';
import { aiAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { getDestinationImageUrl, getDayThemeImageUrl } from '../../utils/images';

const TRAVEL_STYLES = ['Adventure', 'Cultural', 'Relaxation', 'Foodie', 'Budget', 'Luxury', 'Family', 'Solo', 'Couple'];
const INTERESTS = ['History', 'Nature', 'Food & Cuisine', 'Art & Museums', 'Nightlife', 'Shopping', 'Beaches', 'Mountains', 'Architecture', 'Local Markets', 'Wildlife', 'Photography'];

const sectionIcons = { morning: Sun, afternoon: Coffee, evening: Sunset, night: Moon };
const sectionColors = {
  morning: 'from-amber-500/20 to-orange-500/10 border-amber-500/20',
  afternoon: 'from-blue-500/20 to-cyan-500/10 border-blue-500/20',
  evening: 'from-violet-500/20 to-purple-500/10 border-violet-500/20',
  night: 'from-indigo-500/20 to-blue-900/10 border-indigo-500/20',
};

function ActivityItem({ activity }) {
  return (
    <div className="flex gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:border-white/10 transition-all">
      <div className="text-right text-xs text-white/30 mt-0.5 w-14 flex-shrink-0">{activity.time}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white/90 mb-0.5">{activity.title}</p>
        {activity.description && (
          <p className="text-xs text-white/50 leading-relaxed mb-1.5">{activity.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {activity.location && (
            <span className="flex items-center gap-1 text-[10px] text-white/35">
              <MapPin className="w-2.5 h-2.5" /> {activity.location}
            </span>
          )}
          {activity.duration && (
            <span className="flex items-center gap-1 text-[10px] text-white/35">
              <Clock className="w-2.5 h-2.5" /> {activity.duration}
            </span>
          )}
          {activity.estimatedCost > 0 && (
            <span className="text-[10px] bg-indigo-500/15 text-indigo-300 px-1.5 py-0.5 rounded-full font-medium">
              ₹{activity.estimatedCost.toLocaleString()}
            </span>
          )}
        </div>
        {activity.tips && (
          <p className="text-[10px] text-emerald-400/70 mt-1.5 flex gap-1">
            <Star className="w-2.5 h-2.5 mt-0.5 flex-shrink-0" /> {activity.tips}
          </p>
        )}
      </div>
    </div>
  );
}

function DayCard({ day, index, destination }) {
  const [expanded, setExpanded] = useState(index === 0);
  const [imgError, setImgError] = useState(false);

  const allActivities = Object.entries(sectionIcons).reduce((acc, [period]) => {
    const acts = day.sections?.[period] || [];
    return [...acc, ...acts.map(a => ({ ...a, period }))];
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className="glass-card rounded-2xl overflow-hidden border border-white/08"
    >
      {!imgError && (
        <div className="relative h-28 overflow-hidden">
          <img
            src={getDayThemeImageUrl(day.theme, destination)}
            alt={day.theme}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-3 left-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex flex-col items-center justify-center shadow-glow-sm">
              <span className="text-[9px] font-bold text-white/70 leading-none">DAY</span>
              <span className="text-base font-extrabold text-white leading-none">{day.dayNumber}</span>
            </div>
            <div>
              <p className="font-semibold text-white text-sm">{day.theme}</p>
              {day.totalDayCost > 0 && (
                <p className="text-xs text-indigo-300 font-medium">₹{day.totalDayCost.toLocaleString()}</p>
              )}
            </div>
          </div>
        </div>
      )}
      <button
        onClick={() => setExpanded(!expanded)}
        className={`w-full flex items-center gap-4 px-5 py-3 hover:bg-white/[0.02] transition-all ${imgError ? 'pt-5 pb-3' : ''}`}
      >
        {imgError && (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex flex-col items-center justify-center flex-shrink-0 shadow-glow-sm">
            <span className="text-xs font-bold text-white/60">DAY</span>
            <span className="text-lg font-extrabold text-white leading-none">{day.dayNumber}</span>
          </div>
        )}
        <div className="flex-1 text-left min-w-0">
          {imgError && <p className="font-semibold text-white">{day.theme}</p>}
          {day.accommodation?.name && (
            <p className="text-xs text-white/40 mt-0.5">🏨 {day.accommodation.name}</p>
          )}
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          {imgError && day.totalDayCost > 0 && (
            <span className="text-sm font-semibold text-indigo-300">₹{day.totalDayCost.toLocaleString()}</span>
          )}
          <ChevronRight className={`w-4 h-4 text-white/30 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`} />
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-white/[0.05]">
              {/* Accommodation */}
              {day.accommodation?.name && (
                <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-emerald-400 font-medium mb-0.5">ACCOMMODATION</p>
                      <p className="text-sm font-semibold text-white">{day.accommodation.name}</p>
                      {day.accommodation.address && (
                        <p className="text-xs text-white/40">{day.accommodation.address}</p>
                      )}
                    </div>
                    {day.accommodation.estimatedCost && (
                      <p className="text-sm font-bold text-emerald-400">₹{day.accommodation.estimatedCost.toLocaleString()}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Sections */}
              {['morning', 'afternoon', 'evening', 'night'].map(period => {
                const Icon = sectionIcons[period];
                const activities = day.sections?.[period] || [];
                if (!activities.length) return null;

                return (
                  <div key={period}>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r ${sectionColors[period]} border mb-2`}>
                      <Icon className="w-3.5 h-3.5 text-white/60" />
                      <span className="text-xs font-semibold text-white/70 capitalize">{period}</span>
                    </div>
                    <div className="space-y-2 ml-2">
                      {activities.map((activity, i) => (
                        <ActivityItem key={i} activity={activity} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function AIPlannerPage() {
  const { user } = useAuth();
  const [step, setStep] = useState('form'); // form | generating | result
  const [generatedTrip, setGeneratedTrip] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    destination: '',
    budget: '',
    numberOfDays: 5,
    travelStyle: 'Cultural',
    interests: [],
    numberOfTravelers: 1,
    currency: 'INR',
    startDate: '',
  });

  const toggleInterest = (interest) => {
    setForm(p => ({
      ...p,
      interests: p.interests.includes(interest)
        ? p.interests.filter(i => i !== interest)
        : [...p.interests, interest],
    }));
  };

  const handleGenerate = async () => {
    if (!form.destination || !form.budget) {
      toast.error('Please fill in destination and budget.');
      return;
    }
    setStep('generating');
    try {
      const data = await aiAPI.generateItinerary({
        ...form,
        budget: Number(form.budget),
        numberOfDays: Number(form.numberOfDays),
        numberOfTravelers: Number(form.numberOfTravelers),
      });
      setGeneratedTrip(data.itinerary);
      setStep('result');
    } catch (err) {
      setStep('form');
      const msg = err?.response?.data?.error || 'Failed to generate itinerary. Please try again.';
      toast.error(msg);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await aiAPI.saveGeneratedTrip({
        itineraryData: generatedTrip,
        tripParams: { ...form, budget: Number(form.budget), numberOfDays: Number(form.numberOfDays) },
      });
      toast.success('Trip saved to your dashboard!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <AnimatePresence mode="wait">
        {step === 'form' && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium mb-2">
                <Sparkles className="w-4 h-4" />
                AI Itinerary Generator
              </div>
              <h1 className="text-2xl font-bold text-white">Plan your perfect trip</h1>
              <p className="text-white/40 text-sm mt-1">Tell AI about your dream trip and get a complete day-by-day plan in seconds.</p>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-white/08 space-y-6">
              {/* Destination & Budget */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Destination *</label>
                  <div className="relative">
                    <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                      type="text"
                      value={form.destination}
                      onChange={e => setForm(p => ({ ...p, destination: e.target.value }))}
                      placeholder="e.g. Goa, India"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Total Budget *</label>
                  <div className="relative flex">
                    <div className="flex items-center px-3 bg-white/5 border border-r-0 border-white/10 rounded-l-xl text-sm text-white/40">₹</div>
                    <input
                      type="number"
                      value={form.budget}
                      onChange={e => setForm(p => ({ ...p, budget: e.target.value }))}
                      placeholder="25000"
                      className="input-field rounded-l-none flex-1"
                    />
                  </div>
                </div>
              </div>

              {/* Duration, Travelers, Start Date */}
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Duration (days)</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                      type="number"
                      min="1" max="30"
                      value={form.numberOfDays}
                      onChange={e => setForm(p => ({ ...p, numberOfDays: Number(e.target.value) }))}
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Travelers</label>
                  <div className="relative">
                    <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                      type="number"
                      min="1" max="20"
                      value={form.numberOfTravelers}
                      onChange={e => setForm(p => ({ ...p, numberOfTravelers: Number(e.target.value) }))}
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
                    className="input-field"
                    style={{ colorScheme: 'dark' }}
                  />
                </div>
              </div>

              {/* Travel Style */}
              <div>
                <label className="text-xs text-white/40 font-medium mb-3 block uppercase tracking-wider">Travel Style</label>
                <div className="flex flex-wrap gap-2">
                  {TRAVEL_STYLES.map(style => (
                    <button
                      key={style}
                      onClick={() => setForm(p => ({ ...p, travelStyle: style }))}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        form.travelStyle === style
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                          : 'bg-white/5 text-white/50 border border-white/10 hover:border-white/20 hover:text-white/70'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div>
                <label className="text-xs text-white/40 font-medium mb-3 block uppercase tracking-wider">
                  Interests ({form.interests.length} selected)
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map(interest => (
                    <button
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                        form.interests.includes(interest)
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-white/5 text-white/50 border border-white/10 hover:border-white/20 hover:text-white/70'
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              <motion.button
                onClick={handleGenerate}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-4 rounded-xl shadow-glow hover:shadow-glow-lg transition-all"
              >
                <Sparkles className="w-5 h-5" />
                Generate AI Itinerary
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === 'generating' && (
          <motion.div
            key="generating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 gap-6"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-2xl animate-pulse" />
              <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-glow">
                <Sparkles className="w-12 h-12 text-white animate-pulse" />
              </div>
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">AI is crafting your itinerary...</h2>
              <p className="text-white/40">Analyzing {form.destination} · Budget ₹{Number(form.budget).toLocaleString()} · {form.numberOfDays} days</p>
            </div>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map(i => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                  className="w-2 h-2 rounded-full bg-indigo-400"
                />
              ))}
            </div>
            <div className="max-w-xs text-center space-y-2">
              {['Researching hidden gems...', 'Calculating optimal budget...', 'Building day-by-day plan...', 'Adding local food spots...'].map((msg, i) => (
                <motion.p
                  key={msg}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 1.2, duration: 0.5 }}
                  className="text-xs text-white/30"
                >
                  {msg}
                </motion.p>
              ))}
            </div>
          </motion.div>
        )}

        {step === 'result' && generatedTrip && (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Cover image */}
            <div className="relative h-52 rounded-2xl overflow-hidden">
              <img
                src={getDestinationImageUrl(form.destination, 1200, 400)}
                alt={form.destination}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-5 left-6">
                <h1 className="text-3xl font-extrabold text-white drop-shadow-lg">{generatedTrip.tripTitle}</h1>
                <p className="text-white/70 text-sm mt-1 max-w-xl">{generatedTrip.overview}</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 justify-end">
              <motion.button
                onClick={() => setStep('form')}
                whileHover={{ scale: 1.03 }}
                className="flex items-center gap-2 border border-white/15 text-white/70 hover:text-white px-4 py-2.5 rounded-xl text-sm transition-all"
              >
                <RefreshCw className="w-4 h-4" /> Regenerate
              </motion.button>
              <motion.button
                onClick={handleSave}
                disabled={saving}
                whileHover={{ scale: 1.03 }}
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-glow-sm transition-all disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Trip
              </motion.button>
            </div>

            {/* Budget breakdown */}
            {generatedTrip.budgetBreakdown && (
              <div className="glass-card rounded-2xl p-5 border border-white/08">
                <h3 className="text-sm font-semibold text-white mb-4">Budget Breakdown</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {Object.entries(generatedTrip.budgetBreakdown).map(([key, value]) => (
                    <div key={key} className="text-center p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                      <p className="text-lg font-bold text-white">₹{(value || 0).toLocaleString()}</p>
                      <p className="text-[10px] text-white/40 capitalize mt-0.5">{key}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Itinerary days */}
            <div>
              <h2 className="text-sm font-semibold text-white mb-3">Day-by-Day Itinerary</h2>
              <div className="space-y-3">
                {(generatedTrip.days || []).map((day, i) => (
                  <DayCard key={i} day={day} index={i} destination={form.destination} />
                ))}
              </div>
            </div>

            {/* Hidden gems */}
            {generatedTrip.hiddenGems?.length > 0 && (
              <div className="glass-card rounded-2xl p-5 border border-white/08">
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400" /> Hidden Gems
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {generatedTrip.hiddenGems.map((gem, i) => (
                    <div key={i} className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
                      <p className="text-sm font-medium text-white mb-1">{gem.name}</p>
                      <p className="text-xs text-white/50 mb-1.5">{gem.description}</p>
                      {gem.localTip && (
                        <p className="text-xs text-amber-400/70 flex gap-1">
                          <Star className="w-3 h-3 mt-0.5 flex-shrink-0" /> {gem.localTip}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
