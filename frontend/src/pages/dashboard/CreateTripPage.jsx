import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Globe, Calendar, Users, Wallet, Sparkles, ArrowRight, Plane } from 'lucide-react';
import { tripAPI, aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STYLES = ['Adventure', 'Cultural', 'Relaxation', 'Foodie', 'Budget', 'Luxury', 'Family', 'Solo', 'Couple'];

export default function CreateTripPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('manual'); // manual | ai
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    numberOfDays: 5,
    numberOfTravelers: 1,
    travelStyle: 'Cultural',
    budget: { total: '', currency: 'INR' },
    interests: [],
    notes: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'ai') {
        navigate('/dashboard/ai-planner');
        return;
      }
      const days = form.startDate && form.endDate
        ? Math.max(1, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / 86400000))
        : Number(form.numberOfDays);
      const { trip } = await tripAPI.createTrip({
        ...form,
        travelStyle: form.travelStyle.toLowerCase(),
        budget: { total: Number(form.budget.total) || 0, currency: form.budget.currency },
        numberOfDays: days,
        numberOfTravelers: Number(form.numberOfTravelers),
        status: 'planning',
      });
      toast.success('Trip created!');
      navigate(`/dashboard/trips/${trip._id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Create New Trip</h1>
        <p className="text-white/40 text-sm">Plan manually or let AI do the heavy lifting</p>
      </div>

      {/* Mode selector */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { id: 'manual', icon: Plus, label: 'Manual Planning', desc: 'Build your own itinerary step by step' },
          { id: 'ai', icon: Sparkles, label: 'AI-Powered', desc: 'Let AI generate a complete itinerary' },
        ].map(({ id, icon: Icon, label, desc }) => (
          <motion.button
            key={id}
            onClick={() => setMode(id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-4 rounded-2xl border text-left transition-all ${
              mode === id
                ? 'bg-indigo-500/15 border-indigo-500/40 text-white'
                : 'glass-card border-white/08 text-white/60 hover:border-white/15'
            }`}
          >
            <Icon className={`w-5 h-5 mb-2 ${mode === id ? 'text-indigo-400' : 'text-white/40'}`} />
            <p className="text-sm font-semibold">{label}</p>
            <p className="text-xs mt-0.5 opacity-60">{desc}</p>
          </motion.button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 border border-white/08 space-y-4">
        <div>
          <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Trip Title</label>
          <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Goa Summer Escape 2025" required className="input-field" />
        </div>

        <div>
          <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Destination *</label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={form.destination} onChange={e => setForm(p => ({ ...p, destination: e.target.value }))}
              placeholder="City, Country" required className="input-field pl-10" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Start Date</label>
            <input type="date" value={form.startDate}
              onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
              className="input-field" style={{ colorScheme: 'dark' }} />
          </div>
          <div>
            <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">End Date</label>
            <input type="date" value={form.endDate}
              onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
              className="input-field" style={{ colorScheme: 'dark' }} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Travelers</label>
            <div className="relative">
              <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input type="number" min="1" max="50" value={form.numberOfTravelers}
                onChange={e => setForm(p => ({ ...p, numberOfTravelers: e.target.value }))}
                className="input-field pl-10" />
            </div>
          </div>
          <div>
            <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Budget (₹)</label>
            <div className="relative">
              <Wallet className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input type="number" min="0" value={form.budget.total}
                onChange={e => setForm(p => ({ ...p, budget: { ...p.budget, total: e.target.value } }))}
                placeholder="25000" className="input-field pl-10" />
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Travel Style</label>
          <div className="flex flex-wrap gap-2">
            {STYLES.map(style => (
              <button key={style} type="button"
                onClick={() => setForm(p => ({ ...p, travelStyle: style }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  form.travelStyle === style
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                    : 'bg-white/5 text-white/50 border border-white/10 hover:border-white/20'
                }`}>
                {style}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Notes</label>
          <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
            placeholder="Any special notes or requirements..."
            rows={2} className="input-field resize-none" />
        </div>

        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3.5 rounded-xl shadow-glow hover:shadow-glow-lg transition-all disabled:opacity-60"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              {mode === 'ai' ? <Sparkles className="w-4 h-4" /> : <Plane className="w-4 h-4" />}
              {mode === 'ai' ? 'Generate with AI' : 'Create Trip'}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </motion.button>
      </form>
    </div>
  );
}
