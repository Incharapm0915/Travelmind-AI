import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Copy, LogIn, Check, Globe, Calendar, Wallet, Loader2 } from 'lucide-react';
import { groupAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function GroupTripsPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', description: '' });
  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    groupAPI.getGroups().then(data => setGroups(data.groups || [])).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const data = await groupAPI.createGroup(createForm);
      setGroups(prev => [data.group, ...prev]);
      setShowCreate(false);
      setCreateForm({ name: '', description: '' });
      toast.success('Group created!');
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const data = await groupAPI.joinGroup(joinCode);
      setGroups(prev => [data.group, ...prev]);
      setShowJoin(false);
      setJoinCode('');
      toast.success('Joined group!');
    } finally {
      setCreating(false);
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
    toast.success('Invite code copied!');
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Group Trips</h1>
          <p className="text-white/40 text-sm mt-0.5">Plan together, split expenses easily</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button onClick={() => setShowJoin(!showJoin)} whileHover={{ scale: 1.03 }}
            className="flex items-center gap-2 border border-white/15 text-white/70 hover:text-white px-4 py-2 rounded-xl text-sm transition-all">
            <LogIn className="w-4 h-4" /> Join Group
          </motion.button>
          <motion.button onClick={() => setShowCreate(!showCreate)} whileHover={{ scale: 1.03 }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-glow-sm">
            <Plus className="w-4 h-4" /> New Group
          </motion.button>
        </div>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showCreate && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            onSubmit={handleCreate} className="glass-card rounded-2xl p-5 border border-white/08 space-y-3">
            <h3 className="text-sm font-semibold text-white">Create New Group</h3>
            <input required value={createForm.name} onChange={e => setCreateForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Group name (e.g. Goa Squad 2025)" className="input-field text-sm" />
            <textarea value={createForm.description} onChange={e => setCreateForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Description (optional)" rows={2} className="input-field text-sm resize-none" />
            <div className="flex gap-2">
              <button type="submit" disabled={creating}
                className="flex items-center gap-2 btn-primary text-sm py-2 disabled:opacity-60">
                {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                Create Group
              </button>
              <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost text-sm">Cancel</button>
            </div>
          </motion.form>
        )}

        {showJoin && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            onSubmit={handleJoin} className="glass-card rounded-2xl p-5 border border-white/08 space-y-3">
            <h3 className="text-sm font-semibold text-white">Join a Group</h3>
            <input required value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter 8-character invite code" maxLength={8}
              className="input-field text-sm uppercase tracking-widest font-mono" />
            <div className="flex gap-2">
              <button type="submit" disabled={creating || joinCode.length < 6}
                className="flex items-center gap-2 btn-primary text-sm py-2 disabled:opacity-60">
                {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogIn className="w-3.5 h-3.5" />}
                Join Group
              </button>
              <button type="button" onClick={() => setShowJoin(false)} className="btn-ghost text-sm">Cancel</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-white/40">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      ) : groups.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 border border-white/08 text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-base font-semibold text-white mb-2">No groups yet</h3>
          <p className="text-sm text-white/40 mb-4">Create a group to plan trips and split expenses with friends</p>
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl mx-auto">
            <Plus className="w-4 h-4" /> Create Your First Group
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group, i) => (
            <motion.div
              key={group._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card rounded-2xl p-5 border border-white/08 hover:border-white/15 transition-all"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-lg flex-shrink-0">
                  {group.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{group.name}</h3>
                  <p className="text-xs text-white/40">{group.members?.length || 0} members</p>
                </div>
              </div>

              {group.description && (
                <p className="text-xs text-white/50 mb-3 leading-relaxed line-clamp-2">{group.description}</p>
              )}

              <div className="flex items-center gap-1.5 mb-3">
                <div className="flex -space-x-2">
                  {(group.members || []).slice(0, 4).map((m, j) => (
                    <div key={j} className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 border border-[#080810] flex items-center justify-center text-[8px] font-bold text-white">
                      {m.user?.name?.charAt(0) || 'U'}
                    </div>
                  ))}
                  {group.members?.length > 4 && (
                    <div className="w-6 h-6 rounded-full bg-white/10 border border-[#080810] flex items-center justify-center text-[8px] text-white/60">
                      +{group.members.length - 4}
                    </div>
                  )}
                </div>
              </div>

              {group.inviteCode && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <span className="text-xs text-white/30 flex-1">Invite:</span>
                  <span className="text-xs font-mono font-bold text-indigo-400 tracking-widest">{group.inviteCode}</span>
                  <button onClick={() => copyCode(group.inviteCode)}
                    className="p-1 text-white/30 hover:text-white transition-colors">
                    {copiedCode === group.inviteCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
