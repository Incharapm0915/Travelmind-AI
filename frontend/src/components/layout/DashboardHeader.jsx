import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, Menu, LogOut, User, Settings, ChevronDown, Calendar, Plane, Check, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { tripAPI } from '../../services/api';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/dashboard/ai-planner': 'AI Planner',
  '/dashboard/chat': 'AI Assistant',
  '/dashboard/map': 'Map View',
  '/dashboard/budget': 'Budget Analytics',
  '/dashboard/groups': 'Group Trips',
  '/dashboard/profile': 'Profile',
  '/dashboard/create-trip': 'Create Trip',
};

function NotificationPanel({ onClose }) {
  const [stats, setStats] = useState(null);
  const [read, setRead] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tm_notif_read') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    tripAPI.getDashboardStats().then(setStats).catch(() => {});
  }, []);

  const markRead = (id) => {
    const next = [...read, id];
    setRead(next);
    localStorage.setItem('tm_notif_read', JSON.stringify(next));
  };

  const upcomingTrips = stats?.upcomingTrips || [];
  const notifications = [
    ...upcomingTrips.map(t => ({
      id: `trip-${t._id}`,
      icon: Plane,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      title: `Upcoming trip to ${t.destination}`,
      desc: t.startDate ? `Starts ${new Date(t.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : t.title,
      link: `/dashboard/trips/${t._id}`,
    })),
    {
      id: 'welcome',
      icon: Calendar,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
      title: 'Welcome to TravelMind AI',
      desc: 'Plan your first AI-powered trip',
      link: '/dashboard/ai-planner',
    },
  ];

  const unread = notifications.filter(n => !read.includes(n.id));
  const shown = notifications.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-white/10 shadow-2xl overflow-hidden z-[200]"
      style={{ background: '#0f0f1e', backdropFilter: 'blur(24px)' }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
        <div>
          <p className="text-sm font-semibold text-white">Notifications</p>
          {unread.length > 0 && <p className="text-xs text-white/40">{unread.length} unread</p>}
        </div>
        <button onClick={onClose} className="p-1 text-white/30 hover:text-white transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="max-h-72 overflow-y-auto">
        {shown.length === 0 ? (
          <div className="py-8 text-center text-white/30 text-sm">No notifications</div>
        ) : shown.map(n => {
          const Icon = n.icon;
          const isRead = read.includes(n.id);
          return (
            <Link
              key={n.id}
              to={n.link}
              onClick={() => { markRead(n.id); onClose(); }}
              className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-all border-b border-white/[0.04] last:border-0"
            >
              <div className={`w-8 h-8 rounded-xl ${n.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                <Icon className={`w-4 h-4 ${n.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium ${isRead ? 'text-white/50' : 'text-white/90'} truncate`}>{n.title}</p>
                <p className="text-[11px] text-white/30 mt-0.5">{n.desc}</p>
              </div>
              {!isRead && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0 mt-2" />}
            </Link>
          );
        })}
      </div>

      <div className="px-4 py-2.5 border-t border-white/[0.06]">
        <button
          onClick={() => {
            const allIds = shown.map(n => n.id);
            setRead(allIds);
            localStorage.setItem('tm_notif_read', JSON.stringify(allIds));
          }}
          className="text-xs text-white/40 hover:text-white/70 flex items-center gap-1.5 transition-colors"
        >
          <Check className="w-3 h-3" /> Mark all as read
        </button>
      </div>
    </motion.div>
  );
}

export default function DashboardHeader({ onMenuClick }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);
  const dropdownRef = useRef(null);

  const title = pageTitles[location.pathname] || 'TravelMind AI';

  // Compute unread count
  useEffect(() => {
    tripAPI.getDashboardStats().then(stats => {
      const read = JSON.parse(localStorage.getItem('tm_notif_read') || '[]');
      const upcomingCount = (stats?.upcomingTrips || []).length;
      const total = upcomingCount + 1; // +1 for welcome
      const unread = total - read.length;
      setUnreadCount(Math.max(0, unread));
    }).catch(() => {});
  }, []);

  // Click outside to close
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="h-14 px-6 flex items-center justify-between border-b border-white/[0.06] bg-[#080810]/80 backdrop-blur-xl sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="md:hidden p-1.5 text-white/50 hover:text-white hover:bg-white/5 rounded-lg transition-all"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-[15px] font-semibold text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setNotifOpen(o => !o); setDropdownOpen(false); }}
            className="relative p-2 text-white/50 hover:text-white hover:bg-white/5 rounded-lg transition-all"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
            )}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <NotificationPanel onClose={() => { setNotifOpen(false); setUnreadCount(0); }} />
            )}
          </AnimatePresence>
        </div>

        {/* User Menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => { setDropdownOpen(o => !o); setNotifOpen(false); }}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-white/5 transition-all"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <span className="text-sm text-white/80 hidden sm:block">{user?.name?.split(' ')[0]}</span>
            <ChevronDown className="w-3.5 h-3.5 text-white/40 hidden sm:block" />
          </button>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-white/10 py-2 shadow-2xl z-[200]"
                style={{ background: '#0f0f1e', backdropFilter: 'blur(24px)' }}
              >
                <div className="px-4 py-2 border-b border-white/[0.06]">
                  <p className="text-sm font-semibold text-white">{user?.name}</p>
                  <p className="text-xs text-white/40 truncate">{user?.email}</p>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => { navigate('/dashboard/profile'); setDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all"
                  >
                    <User className="w-4 h-4" /> Profile
                  </button>
                  <button
                    onClick={() => { navigate('/dashboard/profile'); setDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </button>
                </div>
                <div className="border-t border-white/[0.06] pt-1">
                  <button
                    onClick={() => { logout(); navigate('/'); setDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
