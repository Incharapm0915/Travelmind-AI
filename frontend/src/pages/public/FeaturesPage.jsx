import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import Navbar from '../../components/landing/Navbar';

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#080810] text-white">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 pt-32 pb-16 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-5xl font-extrabold gradient-text mb-4">Powerful Features</h1>
          <p className="text-white/50 text-lg mb-8">Everything you need for the perfect travel experience</p>
          <Link to="/signup">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-8 py-4 rounded-2xl shadow-glow">
              <Sparkles className="w-4 h-4" /> Get Started Free <ArrowRight className="w-4 h-4" />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
