import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Save, Globe, Brain, LogOut, Lock, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const DNA_STYLES = ['Budget', 'Mid-range', 'Luxury'];
const TRAVEL_STYLES = ['Adventure', 'Cultural', 'Relaxation', 'Foodie', 'Family', 'Solo'];
const FOOD_PREFS = ['Vegetarian', 'Vegan', 'Non-veg', 'Seafood', 'Local cuisine', 'Street food', 'Fine dining'];

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [dna, setDna] = useState({
    budgetStyle: user?.travelDNA?.budgetStyle || 'mid-range',
    travelStyle: user?.travelDNA?.travelStyle || [],
    foodPreferences: user?.travelDNA?.foodPreferences || [],
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await authAPI.updateProfile(profile);
      updateUser(data.user);
      toast.success('Profile updated!');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDNA = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authAPI.updateTravelDNA(dna);
      toast.success('Travel DNA updated!');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 8) return toast.error('New password must be at least 8 characters');
    setSaving(true);
    try {
      await authAPI.changePassword(passwords);
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '' });
    } finally {
      setSaving(false);
    }
  };

  const toggleArrayField = (field, value) => {
    setDna(p => ({
      ...p,
      [field]: p[field].includes(value)
        ? p[field].filter(v => v !== value)
        : [...p[field], value],
    }));
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile Settings</h1>
        <p className="text-white/40 text-sm mt-0.5">Manage your account and Travel DNA</p>
      </div>

      {/* Avatar */}
      <div className="glass-card rounded-2xl p-5 border border-white/08 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-2xl font-bold text-white">
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <div>
          <h2 className="font-semibold text-white">{user?.name}</h2>
          <p className="text-sm text-white/40">{user?.email}</p>
          <p className="text-xs text-indigo-400 mt-0.5 capitalize">{user?.subscription?.plan || 'Free'} Plan</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 glass-card rounded-xl border border-white/08 w-fit">
        {[
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'dna', label: 'Travel DNA', icon: Brain },
          { id: 'security', label: 'Security', icon: Lock },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === id ? 'bg-indigo-500/20 text-indigo-300' : 'text-white/40 hover:text-white/70'
            }`}>
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleSaveProfile}
          className="glass-card rounded-2xl p-6 border border-white/08 space-y-4">
          <h3 className="text-sm font-semibold text-white">Profile Information</h3>
          <div>
            <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                className="input-field pl-10" />
            </div>
          </div>
          <div>
            <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input value={user?.email} disabled className="input-field pl-10 opacity-50 cursor-not-allowed" />
            </div>
          </div>
          <div>
            <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Bio</label>
            <textarea value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
              placeholder="Tell us about yourself and your travel style..."
              rows={3} maxLength={500} className="input-field resize-none text-sm" />
          </div>
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 btn-primary text-sm disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </motion.form>
      )}

      {tab === 'dna' && (
        <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleSaveDNA}
          className="glass-card rounded-2xl p-6 border border-white/08 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">Travel DNA</h3>
            <p className="text-xs text-white/40">Help AI understand your preferences for better recommendations.</p>
          </div>

          <div>
            <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Budget Style</label>
            <div className="flex gap-2">
              {DNA_STYLES.map(style => (
                <button key={style} type="button"
                  onClick={() => setDna(p => ({ ...p, budgetStyle: style.toLowerCase() }))}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                    dna.budgetStyle === style.toLowerCase()
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                      : 'bg-white/5 text-white/50 border border-white/10 hover:border-white/20'
                  }`}>
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Travel Styles</label>
            <div className="flex flex-wrap gap-2">
              {TRAVEL_STYLES.map(style => (
                <button key={style} type="button"
                  onClick={() => toggleArrayField('travelStyle', style)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    dna.travelStyle.includes(style)
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                      : 'bg-white/5 text-white/50 border border-white/10 hover:border-white/20'
                  }`}>
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-white/40 font-medium mb-2 block uppercase tracking-wider">Food Preferences</label>
            <div className="flex flex-wrap gap-2">
              {FOOD_PREFS.map(pref => (
                <button key={pref} type="button"
                  onClick={() => toggleArrayField('foodPreferences', pref)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    dna.foodPreferences.includes(pref)
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-white/5 text-white/50 border border-white/10 hover:border-white/20'
                  }`}>
                  {pref}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="flex items-center gap-2 btn-primary text-sm disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
            Update Travel DNA
          </button>
        </motion.form>
      )}

      {tab === 'security' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <form onSubmit={handleChangePassword} className="glass-card rounded-2xl p-6 border border-white/08 space-y-4">
            <h3 className="text-sm font-semibold text-white">Change Password</h3>
            <div>
              <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">Current Password</label>
              <input type="password" value={passwords.currentPassword}
                onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))}
                placeholder="••••••••" required className="input-field" />
            </div>
            <div>
              <label className="text-xs text-white/40 font-medium mb-1.5 block uppercase tracking-wider">New Password</label>
              <input type="password" value={passwords.newPassword}
                onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))}
                placeholder="Min 8 characters" minLength={8} required className="input-field" />
            </div>
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 btn-primary text-sm disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              Change Password
            </button>
          </form>

          <div className="glass-card rounded-2xl p-5 border border-red-500/20 bg-red-500/5">
            <h3 className="text-sm font-semibold text-red-400 mb-2">Danger Zone</h3>
            <p className="text-xs text-white/40 mb-3">Sign out of your account on this device.</p>
            <button onClick={() => { logout(); navigate('/'); }}
              className="flex items-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 px-4 py-2 rounded-xl text-sm transition-all">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
