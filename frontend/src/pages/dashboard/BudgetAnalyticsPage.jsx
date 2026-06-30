import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet, Plus, TrendingDown, TrendingUp, AlertTriangle, Check,
  Camera, Loader2, ChevronDown, PieChart as PieIcon, BarChart2
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  LineChart, Line, Area, AreaChart
} from 'recharts';
import { budgetAPI, tripAPI, aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#c084fc', '#e879f9', '#fbbf24', '#34d399'];
const CATEGORIES = ['accommodation', 'food', 'transport', 'activities', 'shopping', 'medical', 'miscellaneous'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card border border-white/10 rounded-xl px-3 py-2 text-xs">
      <p className="text-white font-medium">{payload[0].name}</p>
      <p className="text-indigo-400 font-bold">₹{payload[0].value?.toLocaleString()}</p>
    </div>
  );
};

function BudgetHealthMeter({ score, status }) {
  const color = score > 60 ? '#34d399' : score > 30 ? '#fbbf24' : '#ef4444';
  const label = score > 60 ? 'Healthy' : score > 30 ? 'Watch Out' : 'Critical';

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 120 80" className="w-36 h-24">
        <path d="M 15 70 A 50 50 0 0 1 105 70" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" strokeLinecap="round" />
        <motion.path
          d="M 15 70 A 50 50 0 0 1 105 70"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="157"
          initial={{ strokeDashoffset: 157 }}
          animate={{ strokeDashoffset: 157 - (score / 100) * 157 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
        <text x="60" y="70" textAnchor="middle" fill="white" fontSize="22" fontWeight="800">{score}</text>
        <text x="60" y="78" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8">/ 100</text>
      </svg>
      <span className="text-sm font-semibold mt-1" style={{ color }}>{label}</span>
    </div>
  );
}

export default function BudgetAnalyticsPage() {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [optimization, setOptimization] = useState(null);
  const [addForm, setAddForm] = useState({ title: '', amount: '', category: 'food', notes: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    tripAPI.getUserTrips().then(data => {
      setTrips(data.trips || []);
      if (data.trips?.[0]) setSelectedTripId(data.trips[0]._id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedTripId) return;
    setLoading(true);
    Promise.all([
      budgetAPI.getAnalytics(selectedTripId),
      budgetAPI.getExpenses(selectedTripId),
    ]).then(([analyticsData, expensesData]) => {
      setAnalytics(analyticsData);
      setExpenses(expensesData.expenses || []);
    }).finally(() => setLoading(false));
  }, [selectedTripId]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!selectedTripId) return toast.error('Please select a trip first');
    await budgetAPI.addExpense(selectedTripId, { ...addForm, amount: Number(addForm.amount) });
    toast.success('Expense added!');
    setAddForm({ title: '', amount: '', category: 'food', notes: '' });
    setShowAddForm(false);
    // Refresh
    const [a, ex] = await Promise.all([budgetAPI.getAnalytics(selectedTripId), budgetAPI.getExpenses(selectedTripId)]);
    setAnalytics(a);
    setExpenses(ex.expenses || []);
  };

  const handleScanReceipt = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!selectedTripId) return toast.error('Select a trip first');
    setScanning(true);
    try {
      const formData = new FormData();
      formData.append('receipt', file);
      const data = await budgetAPI.scanReceipt(formData);
      const { amount, merchantName, date } = data.extracted;
      setAddForm(p => ({
        ...p,
        amount: amount || '',
        title: merchantName || '',
        notes: date ? `Receipt date: ${date}` : '',
      }));
      setShowAddForm(true);
      toast.success('Receipt scanned! Review and save the expense.');
    } catch {
      toast.error('Could not read receipt. Try a clearer image.');
    } finally {
      setScanning(false);
      e.target.value = '';
    }
  };

  const handleOptimize = async () => {
    if (!selectedTripId) return;
    setOptimizing(true);
    try {
      const data = await aiAPI.optimizeBudget(selectedTripId);
      setOptimization(data.optimization);
      setActiveTab('ai');
    } finally {
      setOptimizing(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium mb-1">
            <Wallet className="w-4 h-4" /> Budget Analytics
          </div>
          <h1 className="text-2xl font-bold text-white">Expense Tracker</h1>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedTripId}
            onChange={e => setSelectedTripId(e.target.value)}
            className="input-field py-2 text-sm max-w-[200px]"
            style={{ colorScheme: 'dark' }}
          >
            <option value="">Select trip</option>
            {trips.map(t => <option key={t._id} value={t._id}>{t.title}</option>)}
          </select>
          <label className={`flex items-center gap-2 border border-white/10 text-white/70 hover:text-white hover:border-white/20 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${scanning ? 'opacity-60 pointer-events-none' : ''}`}>
            {scanning
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Scanning...</>
              : <><Camera className="w-4 h-4" /> Scan Receipt</>}
            <input type="file" accept="image/*" className="hidden" onChange={handleScanReceipt} disabled={scanning} />
          </label>
          <motion.button
            onClick={() => setShowAddForm(!showAddForm)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-glow-sm"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </motion.button>
        </div>
      </div>

      {/* Add Expense Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <form onSubmit={handleAddExpense} className="glass-card rounded-2xl p-5 border border-white/08">
              <h3 className="text-sm font-semibold text-white mb-4">Add New Expense</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  required
                  placeholder="Expense name"
                  value={addForm.title}
                  onChange={e => setAddForm(p => ({ ...p, title: e.target.value }))}
                  className="input-field text-sm"
                />
                <input
                  required type="number" min="0"
                  placeholder="Amount (₹)"
                  value={addForm.amount}
                  onChange={e => setAddForm(p => ({ ...p, amount: e.target.value }))}
                  className="input-field text-sm"
                />
                <select
                  value={addForm.category}
                  onChange={e => setAddForm(p => ({ ...p, category: e.target.value }))}
                  className="input-field text-sm capitalize"
                  style={{ colorScheme: 'dark' }}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input
                  placeholder="Notes (optional)"
                  value={addForm.notes}
                  onChange={e => setAddForm(p => ({ ...p, notes: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>
              <div className="flex gap-2 mt-3">
                <button type="submit" className="btn-primary text-sm py-2">Save Expense</button>
                <button type="button" onClick={() => setShowAddForm(false)} className="btn-ghost text-sm">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {loading && (
        <div className="flex items-center justify-center py-16 gap-3 text-white/40">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading analytics...
        </div>
      )}

      {analytics && !loading && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Budget', value: `₹${analytics.totalBudget?.toLocaleString()}`, icon: Wallet, color: 'from-indigo-500 to-violet-600' },
              { label: 'Total Spent', value: `₹${analytics.totalSpent?.toLocaleString()}`, icon: TrendingDown, color: 'from-rose-500 to-pink-600' },
              { label: 'Remaining', value: `₹${analytics.remaining?.toLocaleString()}`, icon: TrendingUp, color: 'from-emerald-500 to-teal-600' },
              { label: 'Status', value: analytics.status?.replace('-', ' '), icon: analytics.status === 'critical' ? AlertTriangle : Check, color: analytics.status === 'on-track' ? 'from-emerald-500 to-teal-600' : 'from-amber-500 to-orange-600' },
            ].map(({ label, value, icon: Icon, color }, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass-card rounded-2xl p-4 border border-white/08"
              >
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <p className="text-xl font-bold text-white capitalize">{value}</p>
                <p className="text-xs text-white/40 mt-0.5">{label}</p>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 glass-card rounded-xl border border-white/08 w-fit">
            {[
              { id: 'overview', label: 'Overview', icon: PieIcon },
              { id: 'transactions', label: 'Transactions', icon: BarChart2 },
              { id: 'ai', label: 'AI Optimizer', icon: Wallet },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === id ? 'bg-indigo-500/20 text-indigo-300' : 'text-white/40 hover:text-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid lg:grid-cols-3 gap-6">
                {/* Health Meter */}
                <div className="glass-card rounded-2xl p-5 border border-white/08 flex flex-col items-center justify-center gap-2">
                  <p className="text-sm font-semibold text-white mb-2">Budget Health</p>
                  <BudgetHealthMeter score={analytics.healthScore || 0} status={analytics.status} />
                  <div className="w-full mt-2">
                    <div className="flex justify-between text-xs text-white/40 mb-1">
                      <span>Spent</span>
                      <span>{Math.round((analytics.totalSpent / analytics.totalBudget) * 100) || 0}%</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (analytics.totalSpent / analytics.totalBudget) * 100)}%` }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Pie Chart */}
                <div className="glass-card rounded-2xl p-5 border border-white/08">
                  <p className="text-sm font-semibold text-white mb-3">Spending by Category</p>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={analytics.expensesByCategory} cx="50%" cy="50%"
                          innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="total"
                          nameKey="_id">
                          {analytics.expensesByCategory?.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-1.5 mt-2">
                    {analytics.expensesByCategory?.slice(0, 4).map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                          <span className="text-white/50 capitalize">{item._id}</span>
                        </div>
                        <span className="text-white/70 font-medium">₹{item.total?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Daily Expenses */}
                <div className="glass-card rounded-2xl p-5 border border-white/08">
                  <p className="text-sm font-semibold text-white mb-3">Daily Spending</p>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.dailyExpenses}>
                        <defs>
                          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="_id" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} tickLine={false} />
                        <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} tickLine={false} axisLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} fill="url(#areaGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'transactions' && (
              <motion.div key="transactions" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="glass-card rounded-2xl border border-white/08 overflow-hidden">
                <div className="p-4 border-b border-white/[0.05]">
                  <h3 className="text-sm font-semibold text-white">All Transactions</h3>
                </div>
                <div className="divide-y divide-white/[0.04]">
                  {expenses.length === 0 ? (
                    <div className="py-10 text-center text-white/30 text-sm">No expenses yet</div>
                  ) : expenses.map((exp, i) => (
                    <motion.div
                      key={exp._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.02] transition-all"
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center text-sm">
                        {exp.category === 'food' ? '🍽️' : exp.category === 'transport' ? '🚌' : exp.category === 'accommodation' ? '🏨' : exp.category === 'activities' ? '🎯' : '💰'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white/90 truncate">{exp.title}</p>
                        <p className="text-xs text-white/40 capitalize">{exp.category} · {new Date(exp.date).toLocaleDateString()}</p>
                      </div>
                      <span className="text-sm font-semibold text-white/80">₹{exp.amount?.toLocaleString()}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'ai' && (
              <motion.div key="ai" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {!optimization ? (
                  <div className="glass-card rounded-2xl p-8 border border-white/08 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
                      <Wallet className="w-8 h-8 text-indigo-400" />
                    </div>
                    <h3 className="text-base font-semibold text-white mb-2">AI Budget Optimizer</h3>
                    <p className="text-sm text-white/40 mb-6 max-w-sm mx-auto">
                      Let AI analyze your spending patterns and find opportunities to save money without compromising your trip.
                    </p>
                    <motion.button
                      onClick={handleOptimize}
                      disabled={optimizing}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium mx-auto shadow-glow disabled:opacity-60"
                    >
                      {optimizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                      Optimize My Budget
                    </motion.button>
                  </div>
                ) : (
                  <>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div className="glass-card rounded-xl p-4 border border-white/08 text-center">
                        <p className="text-3xl font-extrabold text-white">{optimization.healthScore}</p>
                        <p className="text-xs text-white/40 mt-1">Health Score</p>
                      </div>
                      <div className="glass-card rounded-xl p-4 border border-white/08 text-center">
                        <p className="text-3xl font-extrabold text-emerald-400">₹{optimization.projectedTotal?.toLocaleString()}</p>
                        <p className="text-xs text-white/40 mt-1">Projected Total</p>
                      </div>
                      <div className="glass-card rounded-xl p-4 border border-white/08 text-center">
                        <p className="text-3xl font-extrabold text-indigo-400">₹{optimization.recommendedDailyBudget?.toLocaleString()}</p>
                        <p className="text-xs text-white/40 mt-1">Daily Budget</p>
                      </div>
                    </div>

                    {optimization.savingsOpportunities?.map((opp, i) => (
                      <div key={i} className="glass-card rounded-xl p-4 border border-emerald-500/20 bg-emerald-500/5">
                        <div className="flex items-start gap-3">
                          <TrendingDown className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-white capitalize">{opp.area}</p>
                            <p className="text-xs text-white/60 mt-0.5">{opp.suggestion}</p>
                          </div>
                          <span className="text-sm font-bold text-emerald-400 flex-shrink-0">Save ₹{opp.potentialSaving?.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}

                    {optimization.insights?.map((insight, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-white/60">
                        <Check className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                        {insight}
                      </div>
                    ))}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {!selectedTripId && !loading && (
        <div className="glass-card rounded-2xl p-12 border border-white/08 text-center">
          <Wallet className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <p className="text-white/40 text-sm">Select a trip to view budget analytics</p>
        </div>
      )}
    </div>
  );
}
