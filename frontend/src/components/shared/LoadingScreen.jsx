import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#080810] flex items-center justify-center z-50">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-2xl animate-pulse" />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative flex flex-col items-center gap-6"
        >
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-glow">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path d="M16 4C9.37 4 4 9.37 4 16s5.37 12 12 12 12-5.37 12-12S22.63 4 16 4z" fill="rgba(255,255,255,0.1)" />
                <path d="M16 8l2.5 7.5H26l-6 4.5 2.5 7.5L16 23l-6.5 4.5 2.5-7.5-6-4.5h7.5L16 8z" fill="white" />
              </svg>
            </div>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-2xl border-2 border-transparent border-t-indigo-500 border-r-purple-500"
            />
          </div>

          <div className="flex flex-col items-center gap-2">
            <h2 className="text-xl font-bold gradient-text">TravelMind AI</h2>
            <div className="flex gap-1">
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  className="w-1.5 h-1.5 rounded-full bg-indigo-400"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
