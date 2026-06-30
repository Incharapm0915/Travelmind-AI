import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import Navbar from '../../components/landing/Navbar';

const plans = [
  { name: 'Explorer', price: 0, features: ['3 AI itineraries/month', 'Basic budget tracking', 'PDF export'], popular: false },
  { name: 'Voyager', price: 299, features: ['Unlimited AI itineraries', 'Advanced budget optimizer', 'AI chatbot', 'Premium PDFs', 'Hidden gems engine', 'Group collaboration'], popular: true },
  { name: 'Nomad', price: 799, features: ['Everything in Voyager', 'Unlimited groups', 'Voice AI assistant', 'API access'], popular: false },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#080810] text-white">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 pt-32 pb-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-extrabold gradient-text mb-4">Simple Pricing</h1>
          <p className="text-white/50 text-lg">Start free. Scale as you travel.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={`rounded-2xl p-6 ${plan.popular ? 'bg-gradient-to-b from-indigo-500/20 to-purple-500/10 border-2 border-indigo-500/40' : 'glass-card border border-white/08'}`}>
              {plan.popular && <div className="text-center mb-3"><span className="text-xs bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-3 py-1 rounded-full font-bold">Most Popular</span></div>}
              <h3 className="text-lg font-bold text-white mb-2">{plan.name}</h3>
              <div className="text-4xl font-extrabold text-white mb-4">{plan.price === 0 ? 'Free' : `₹${plan.price}`}{plan.price > 0 && <span className="text-sm text-white/40">/mo</span>}</div>
              <ul className="space-y-2 mb-6">{plan.features.map((f, j) => (<li key={j} className="flex items-center gap-2 text-sm text-white/70"><Check className="w-4 h-4 text-indigo-400" />{f}</li>))}</ul>
              <Link to="/signup"><button className={`w-full py-3 rounded-xl font-semibold text-sm ${plan.popular ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white' : 'border border-white/15 text-white/70 hover:text-white'}`}>Get Started</button></Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
