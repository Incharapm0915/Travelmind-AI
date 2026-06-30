import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Sparkles, MessageSquare, Map, Wallet,
  Users, Globe, User, Plus, ChevronRight, X, Plane,
  TrendingUp, Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', exact: true },
  { icon: Sparkles, label: 'AI Planner', path: '/dashboard/ai-planner' },
  { icon: MessageSquare, label: 'AI Assistant', path: '/dashboard/chat' },
  { icon: Map, label: 'Map View', path: '/dashboard/map' },
  { icon: Wallet, label: 'Budget', path: '/dashboard/budget' },
  { icon: Users, label: 'Groups', path: '/dashboard/groups' },
  { icon: Globe, label: 'Explore', path: '/explore' },
];

const bottomItems = [
  { icon: User, label: 'Profile', path: '/dashboard/profile' },
  { icon: Settings, label: 'Settings', path: '/dashboard/profile' },
];

export default function Sidebar({ collapsed, onToggle, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <motion.div
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="h-screen glass-dark border-r border-white/[0.06] flex flex-col py-4 relative z-10 overflow-hidden"
    >
      {/* Logo */}
      <div className="px-4 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-glow-sm">
            <Plane className="w-4 h-4 text-white" />
          </div>
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="min-w-0"
              >
                <p className="font-bold text-white text-sm leading-tight">TravelMind</p>
                <p className="text-[10px] text-indigo-400 font-medium">AI Travel Planner</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {onClose ? (
          <button onClick={onClose} className="p-1 text-white/40 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onToggle}
            className="p-1 text-white/40 hover:text-white transition-colors hidden md:block"
          >
            <ChevronRight className={cn("w-4 h-4 transition-transform duration-300", collapsed && "rotate-180")} />
          </button>
        )}
      </div>

      {/* Create Trip Button */}
      <div className="px-3 mb-4">
        <NavLink to="/dashboard/create-trip">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 cursor-pointer transition-all",
              "bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/20",
              "hover:from-indigo-500/30 hover:to-purple-500/30 hover:border-indigo-500/40",
              collapsed && "justify-center px-2"
            )}
          >
            <Plus className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm font-medium text-indigo-300 whitespace-nowrap"
                >
                  New Trip
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </NavLink>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, path, exact }) => (
          <NavLink
            key={path}
            to={path}
            end={exact}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
              isActive
                ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/20"
                : "text-white/50 hover:text-white hover:bg-white/5",
              collapsed && "justify-center px-2"
            )}
          >
            {({ isActive }) => (
              <>
                <Icon className={cn(
                  "w-4.5 h-4.5 flex-shrink-0 transition-colors",
                  isActive ? "text-indigo-400" : "text-white/40 group-hover:text-white/70"
                )} size={18} />
                <AnimatePresence mode="wait">
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm font-medium whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {isActive && !collapsed && (
                  <motion.div
                    layoutId="active-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="px-3 pt-4 border-t border-white/[0.06] space-y-0.5">
        {bottomItems.map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-white/50 hover:text-white hover:bg-white/5",
              collapsed && "justify-center px-2"
            )}
          >
            <Icon className="w-4 h-4 flex-shrink-0 text-white/40" size={16} />
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="text-sm font-medium whitespace-nowrap">
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}

        {/* User Avatar */}
        <div className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-all mt-1",
          collapsed && "justify-center px-2"
        )}>
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center flex-shrink-0 text-xs font-bold text-white">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0 flex-1">
                <p className="text-sm font-medium text-white/90 truncate">{user?.name}</p>
                <p className="text-[10px] text-white/40 truncate capitalize">{user?.subscription?.plan || 'free'} plan</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
