import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import DashboardHeader from './DashboardHeader';

function ChatbotFAB() {
  const navigate = useNavigate();
  const location = useLocation();
  const [hovered, setHovered] = useState(false);

  // Hide on the chat page itself
  if (location.pathname === '/dashboard/chat') return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            className="px-3 py-1.5 rounded-xl text-xs font-medium text-white/80 pointer-events-none"
            style={{ background: '#0f0f1e', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            AI Assistant
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.93 }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        onClick={() => navigate('/dashboard/chat')}
        className="relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl"
        style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' }}
      >
        {/* Pulse ring */}
        <span className="absolute inset-0 rounded-2xl animate-ping opacity-20"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }} />

        {/* Robot face SVG */}
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Antenna */}
          <line x1="16" y1="2" x2="16" y2="7" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
          <circle cx="16" cy="1.5" r="1.5" fill="white"/>
          {/* Head */}
          <rect x="5" y="7" width="22" height="17" rx="4" fill="white" fillOpacity="0.92"/>
          {/* Eyes */}
          <circle cx="11.5" cy="14" r="2.5" fill="#6366f1"/>
          <circle cx="20.5" cy="14" r="2.5" fill="#6366f1"/>
          <circle cx="12.5" cy="13" r="0.8" fill="white"/>
          <circle cx="21.5" cy="13" r="0.8" fill="white"/>
          {/* Mouth */}
          <rect x="10" y="19" width="12" height="2" rx="1" fill="#6366f1" fillOpacity="0.6"/>
          {/* Ears */}
          <rect x="2" y="12" width="3" height="5" rx="1.5" fill="white" fillOpacity="0.7"/>
          <rect x="27" y="12" width="3" height="5" rx="1.5" fill="white" fillOpacity="0.7"/>
          {/* Body hint */}
          <rect x="10" y="24" width="12" height="5" rx="2" fill="white" fillOpacity="0.4"/>
        </svg>
      </motion.button>
    </div>
  );
}

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#080810] overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar collapsed={!sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 z-50 md:hidden"
            >
              <Sidebar collapsed={false} onClose={() => setMobileSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DashboardHeader
          onMenuClick={() => setMobileSidebarOpen(true)}
          sidebarOpen={sidebarOpen}
        />

        <main className="flex-1 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Floating AI Chatbot Button */}
      <ChatbotFAB />
    </div>
  );
}
