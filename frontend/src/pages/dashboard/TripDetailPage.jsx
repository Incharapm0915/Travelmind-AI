import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Globe, Calendar, Users, Wallet, MapPin, Edit3,
  Download, Trash2, Share2, Sparkles, ChevronRight, Sun, Coffee,
  Sunset, Moon, Star, Clock, Loader2
} from 'lucide-react';
import { useTrip } from '../../context/TripContext';
import { pdfAPI } from '../../services/api';
import toast from 'react-hot-toast';

const statusColors = {
  planning: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  upcoming: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  ongoing: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  completed: 'bg-white/10 text-white/60 border-white/20',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const sectionIcons = { morning: Sun, afternoon: Coffee, evening: Sunset, night: Moon };

export default function TripDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchTrip, currentTrip, loading, deleteTrip } = useTrip();
  const [activeDay, setActiveDay] = useState(0);
  const [exporting, setExporting] = useState(false);

  useEffect(() => { fetchTrip(id); }, [id]);

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const blob = await pdfAPI.generatePDF(id);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentTrip?.title || 'trip'}-itinerary.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF exported successfully!');
    } catch {
      toast.error('Failed to export PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this trip? This action cannot be undone.')) return;
    await deleteTrip(id);
    navigate('/dashboard');
    toast.success('Trip deleted.');
  };

  if (loading && !currentTrip) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-white/40">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading trip...
      </div>
    );
  }

  if (!currentTrip) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-white/40">
        <p>Trip not found.</p>
        <Link to="/dashboard" className="text-indigo-400 hover:text-indigo-300 text-sm">← Back to Dashboard</Link>
      </div>
    );
  }

  const trip = currentTrip;
  const activeItinerary = trip.itinerary?.[activeDay];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Back + Actions */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          <motion.button
            onClick={handleExportPDF}
            disabled={exporting}
            whileHover={{ scale: 1.03 }}
            className="flex items-center gap-2 border border-white/15 text-white/70 hover:text-white px-3 py-2 rounded-xl text-sm transition-all disabled:opacity-60"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export PDF
          </motion.button>
          <Link to={`/dashboard/ai-planner`}>
            <motion.button whileHover={{ scale: 1.03 }}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-3 py-2 rounded-xl text-sm font-medium shadow-glow-sm">
              <Sparkles className="w-3.5 h-3.5" /> Ask AI
            </motion.button>
          </Link>
          <button onClick={handleDelete}
            className="p-2 text-white/30 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Trip Header */}
      <div className="glass-card rounded-2xl p-6 border border-white/08">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-glow-sm">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-white">{trip.title}</h1>
              <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border capitalize ${statusColors[trip.status] || statusColors.planning}`}>
                {trip.status}
              </span>
              {trip.aiGenerated && (
                <span className="px-2 py-1 rounded-lg text-xs bg-violet-500/15 text-violet-300 border border-violet-500/25 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Generated
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-white/50">
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{trip.destination}</span>
              {trip.startDate && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(trip.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
              <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{trip.numberOfTravelers} traveler(s)</span>
              <span className="flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" />₹{(trip.budget?.total || 0).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Budget progress */}
        {trip.budget?.total > 0 && (
          <div className="mt-4 pt-4 border-t border-white/[0.05]">
            <div className="flex justify-between text-xs text-white/40 mb-1.5">
              <span>Budget used: ₹{(trip.budget.spent || 0).toLocaleString()}</span>
              <span>₹{(trip.budget.total - (trip.budget.spent || 0)).toLocaleString()} remaining</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, ((trip.budget.spent || 0) / trip.budget.total) * 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Itinerary */}
      {trip.itinerary?.length > 0 && (
        <div className="grid lg:grid-cols-4 gap-4">
          {/* Day selector */}
          <div className="space-y-1.5">
            {trip.itinerary.map((day, i) => (
              <motion.button
                key={i}
                onClick={() => setActiveDay(i)}
                whileHover={{ x: 2 }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                  activeDay === i
                    ? 'bg-indigo-500/15 border border-indigo-500/30 text-white'
                    : 'hover:bg-white/5 text-white/60 hover:text-white border border-transparent'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  activeDay === i ? 'bg-indigo-500 text-white' : 'bg-white/5 text-white/40'
                }`}>
                  {day.dayNumber}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{day.theme}</p>
                  {day.totalDayCost > 0 && <p className="text-[10px] text-indigo-400">₹{day.totalDayCost.toLocaleString()}</p>}
                </div>
              </motion.button>
            ))}
          </div>

          {/* Day detail */}
          {activeItinerary && (
            <div className="lg:col-span-3 space-y-4">
              <div className="glass-card rounded-2xl p-4 border border-white/08">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex flex-col items-center justify-center">
                    <span className="text-[9px] font-bold text-white/60">DAY</span>
                    <span className="text-sm font-extrabold text-white leading-none">{activeItinerary.dayNumber}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{activeItinerary.theme}</h3>
                    {activeItinerary.accommodation?.name && (
                      <p className="text-xs text-white/40">🏨 {activeItinerary.accommodation.name}</p>
                    )}
                  </div>
                  {activeItinerary.totalDayCost > 0 && (
                    <div className="ml-auto">
                      <span className="text-sm font-bold text-indigo-300">₹{activeItinerary.totalDayCost.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {['morning', 'afternoon', 'evening', 'night'].map(period => {
                  const Icon = sectionIcons[period];
                  const activities = activeItinerary.sections?.[period] || [];
                  if (!activities.length) return null;
                  return (
                    <div key={period} className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="w-3.5 h-3.5 text-white/40" />
                        <span className="text-xs font-semibold text-white/40 capitalize">{period}</span>
                      </div>
                      <div className="space-y-2 ml-5">
                        {activities.map((activity, i) => (
                          <div key={i} className="flex gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                            <span className="text-xs text-white/30 w-14 flex-shrink-0 mt-0.5">{activity.time}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white/85">{activity.title}</p>
                              {activity.description && <p className="text-xs text-white/45 mt-0.5 leading-relaxed">{activity.description}</p>}
                              <div className="flex flex-wrap gap-2 mt-1.5">
                                {activity.location && <span className="text-[10px] text-white/30 flex items-center gap-1"><MapPin className="w-2.5 h-2.5" />{activity.location}</span>}
                                {activity.duration && <span className="text-[10px] text-white/30 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{activity.duration}</span>}
                                {activity.estimatedCost > 0 && <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded">₹{activity.estimatedCost.toLocaleString()}</span>}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hidden Gems */}
      {trip.hiddenGems?.length > 0 && (
        <div className="glass-card rounded-2xl p-5 border border-white/08">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400" /> Hidden Gems
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {trip.hiddenGems.map((gem, i) => (
              <div key={i} className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
                <p className="text-sm font-medium text-white mb-1">{gem.name}</p>
                <p className="text-xs text-white/50">{gem.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
