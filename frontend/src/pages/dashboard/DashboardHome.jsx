import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Plus, TrendingUp, Globe, Clock, Wallet,
  ArrowRight, Map, Users, Plane, Calendar, ChevronRight,
  BarChart3, Star, MessageSquare, Zap, MapPin
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTrip } from '../../context/TripContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { getDestinationImageUrl } from '../../utils/images';

const COLORS = ['#6366f1', '#1e1b4b'];

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

const QUICK_ACTIONS = [
  { icon: Sparkles, label: 'Generate AI Trip', sub: 'Let AI craft your journey', path: '/dashboard/ai-planner', color: 'from-indigo-500 to-violet-600', glow: 'rgba(99,102,241,0.4)' },
  { icon: MessageSquare, label: 'AI Assistant', sub: 'Ask anything about travel', path: '/dashboard/chat', color: 'from-violet-500 to-purple-600', glow: 'rgba(139,92,246,0.4)' },
  { icon: Map, label: 'Map View', sub: 'Explore on interactive map', path: '/dashboard/map', color: 'from-sky-500 to-cyan-600', glow: 'rgba(14,165,233,0.4)' },
  { icon: Users, label: 'Group Trip', sub: 'Plan with friends & family', path: '/dashboard/groups', color: 'from-pink-500 to-rose-600', glow: 'rgba(236,72,153,0.4)' },
];

const INSPIRE = [
  { name: 'Goa', duration: '4 Days', from: '₹12K', img: 'photo-1512343879784-a960bf40e7f2', tag: 'Beach' },
  { name: 'Manali', duration: '6 Days', from: '₹15K', img: 'photo-1558618666-fcd25c85cd64', tag: 'Mountains' },
  { name: 'Kerala', duration: '5 Days', from: '₹18K', img: 'photo-1602216056096-3b40cc0c9944', tag: 'Nature' },
  { name: 'Bali', duration: '7 Days', from: '₹55K', img: 'photo-1537996194471-e657df975ab4', tag: 'International' },
];

function StatCard({ icon: Icon, label, value, sub, color, glow }) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="relative rounded-2xl p-5 overflow-hidden group cursor-default"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
        style={{ background: `radial-gradient(circle at top left, ${glow} 0%, transparent 60%)` }} />
      <div className="relative z-10">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <p className="text-2xl font-extrabold text-white mb-0.5">{value}</p>
        <p className="text-sm text-white/50">{label}</p>
        {sub && <p className="text-xs text-white/25 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

function TripCard({ trip }) {
  const statusConfig = {
    planning: { label: 'Planning', cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/20' },
    upcoming: { label: 'Upcoming', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20' },
    ongoing: { label: 'Ongoing', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/20' },
    completed: { label: 'Done', cls: 'bg-white/8 text-white/40 border-white/10' },
  };
  const sc = statusConfig[trip.status] || statusConfig.planning;
  const spent = trip.budget?.spent || 0;
  const total = trip.budget?.total || 0;
  const pct = total > 0 ? Math.min(100, (spent / total) * 100) : 0;

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -2 }}
      className="group rounded-2xl overflow-hidden transition-all duration-300"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
    >
      {/* Destination image banner */}
      <div className="relative h-24 overflow-hidden">
        <img
          src={getDestinationImageUrl(trip.destination, 600, 200)}
          alt={trip.destination}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-white/70" />
          <span className="text-xs font-semibold text-white">{trip.destination}</span>
        </div>
        <span className={`absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full font-medium border capitalize ${sc.cls}`}>
          {sc.label}
        </span>
      </div>

      <div className="p-3.5">
        <h3 className="text-sm font-semibold text-white mb-1 truncate group-hover:text-indigo-300 transition-colors">{trip.title}</h3>
        {trip.startDate && (
          <p className="text-xs text-white/30 flex items-center gap-1 mb-2.5">
            <Calendar className="w-3 h-3" />
            {new Date(trip.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        )}
        {total > 0 && (
          <div>
            <div className="flex justify-between text-[10px] text-white/30 mb-1">
              <span>₹{spent.toLocaleString()} spent</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
              />
            </div>
          </div>
        )}
        <Link to={`/dashboard/trips/${trip._id}`}
          className="mt-3 flex items-center justify-between text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
          <span>View trip</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const { fetchDashboardStats, dashboardStats, loading } = useTrip();

  useEffect(() => { fetchDashboardStats(); }, []);

  const stats = dashboardStats;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const budgetPieData = stats?.budgetStats?.totalBudget > 0 ? [
    { name: 'Spent', value: stats.budgetStats.totalSpent || 0 },
    { name: 'Remaining', value: Math.max(0, stats.budgetStats.totalBudget - (stats.budgetStats.totalSpent || 0)) },
  ] : [];

  return (
    <div className="p-5 md:p-7 max-w-7xl mx-auto space-y-7">

      {/* ── Welcome Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden"
        style={{ minHeight: 160 }}
      >
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1400&h=400&q=80"
          alt="travel"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 md:p-8">
          <div>
            <p className="text-white/50 text-sm mb-1">{greeting} 👋</p>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-2">
              {user?.name?.split(' ')[0]}'s Travel Hub
            </h1>
            <p className="text-white/40 text-sm max-w-sm">Where will your next adventure take you?</p>
          </div>
          <div className="flex gap-3">
            <Link to="/dashboard/ai-planner">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-5 py-2.5 rounded-xl shadow-glow hover:shadow-glow-lg transition-all text-sm"
              >
                <Sparkles className="w-4 h-4" /> Plan with AI
              </motion.button>
            </Link>
            <Link to="/dashboard/create-trip">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold px-5 py-2.5 rounded-xl transition-all text-sm backdrop-blur-sm"
              >
                <Plus className="w-4 h-4" /> New Trip
              </motion.button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* ── Stat Cards ── */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Globe} label="Total Trips" value={stats?.totalTrips ?? '—'} sub="All time" color="from-indigo-500 to-violet-600" glow="rgba(99,102,241,0.3)" />
        <StatCard icon={Plane} label="Upcoming" value={stats?.upcomingTrips?.length ?? '—'} sub="Trips ahead" color="from-violet-500 to-purple-600" glow="rgba(139,92,246,0.3)" />
        <StatCard icon={Wallet} label="Total Budget" value={stats?.budgetStats?.totalBudget ? `₹${(stats.budgetStats.totalBudget / 1000).toFixed(0)}K` : '—'} sub="All trips" color="from-emerald-500 to-teal-600" glow="rgba(16,185,129,0.3)" />
        <StatCard icon={BarChart3} label="Completed" value={stats?.completedTrips ?? '—'} sub="Adventures done" color="from-amber-500 to-orange-600" glow="rgba(245,158,11,0.3)" />
      </motion.div>

      {/* ── Main Grid ── */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Recent Trips */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Recent Trips</h2>
            <Link to="/dashboard/create-trip" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
              All trips <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden animate-pulse" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="h-24 bg-white/5" />
                  <div className="p-3.5 space-y-2">
                    <div className="h-3 bg-white/5 rounded w-2/3" />
                    <div className="h-2 bg-white/5 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : stats?.recentTrips?.length > 0 ? (
            <motion.div variants={stagger} initial="hidden" animate="show" className="grid sm:grid-cols-2 gap-4">
              {stats.recentTrips.map(trip => <TripCard key={trip._id} trip={trip} />)}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl p-10 text-center"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)' }}
            >
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
                <Plane className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">No trips yet</h3>
              <p className="text-sm text-white/40 mb-5">Your AI-powered adventure starts here</p>
              <Link to="/dashboard/ai-planner">
                <button className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl shadow-glow">
                  <Sparkles className="w-4 h-4" /> Generate with AI
                </button>
              </Link>
            </motion.div>
          )}
        </div>

        {/* Right Column */}
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5">

          {/* Quick Actions */}
          <motion.div variants={fadeUp} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ACTIONS.map(({ icon: Icon, label, path, color, glow }) => (
                <Link key={path} to={path}>
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="relative p-3 rounded-xl text-center group overflow-hidden transition-all"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                  >
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-2 shadow-lg group-hover:scale-110 transition-transform`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-[11px] font-semibold text-white/80 group-hover:text-white transition-colors leading-tight">{label}</p>
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Budget Overview */}
          {budgetPieData.length > 0 && (
            <motion.div variants={fadeUp} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Wallet className="w-3.5 h-3.5 text-emerald-400" /> Budget Overview
              </h3>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={budgetPieData} cx="50%" cy="50%" innerRadius={38} outerRadius={58} paddingAngle={4} dataKey="value">
                      {budgetPieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#0f0f1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', fontSize: '12px' }}
                      formatter={v => [`₹${v.toLocaleString()}`, '']}
                      itemStyle={{ color: 'rgba(255,255,255,0.7)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {budgetPieData.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-xs mt-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                    <span className="text-white/40">{item.name}</span>
                  </div>
                  <span className="text-white/70 font-medium">₹{item.value.toLocaleString()}</span>
                </div>
              ))}
            </motion.div>
          )}

          {/* Upcoming trips */}
          {stats?.upcomingTrips?.length > 0 && (
            <motion.div variants={fadeUp} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Upcoming
              </h3>
              {stats.upcomingTrips.slice(0, 2).map(trip => (
                <Link key={trip._id} to={`/dashboard/trips/${trip._id}`}>
                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/5 transition-all mb-1">
                    <img
                      src={getDestinationImageUrl(trip.destination, 100, 100)}
                      alt={trip.destination}
                      className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white/80 truncate">{trip.destination}</p>
                      <p className="text-[10px] text-white/30">
                        {new Date(trip.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/20" />
                  </div>
                </Link>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* ── Inspire Section ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> Get Inspired
          </h2>
          <Link to="/explore" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
            Explore all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {INSPIRE.map((dest, i) => (
            <motion.div
              key={dest.name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="group relative rounded-2xl overflow-hidden cursor-pointer"
              style={{ aspectRatio: '4/3' }}
            >
              <img
                src={`https://images.unsplash.com/${dest.img}?auto=format&fit=crop&w=400&h=300&q=80`}
                alt={dest.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute top-2.5 left-2.5 bg-black/40 backdrop-blur-sm text-white/70 text-[10px] font-medium px-2 py-0.5 rounded-lg">{dest.tag}</div>
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-sm font-bold text-white mb-0.5">{dest.name}</p>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] text-white/50">{dest.duration}</p>
                  <p className="text-[11px] text-white font-semibold">{dest.from}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
