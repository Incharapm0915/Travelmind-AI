import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Map, Wallet, Users, Globe, ArrowRight, Star, Zap,
  Brain, MessageSquare, FileDown, Camera, Compass, Cloud, ChevronRight,
  TrendingUp, Shield, Plane, Check
} from 'lucide-react';
import Navbar from '../../components/landing/Navbar';

const FEATURES = [
  { icon: Brain, title: 'AI Itinerary Generator', desc: 'GPT-4 powered day-by-day plans with activities, food spots, timing, and cost breakdowns tailored to your style.', color: 'from-violet-500 to-purple-600', glow: 'rgba(139,92,246,0.3)' },
  { icon: MessageSquare, title: 'AI Travel Chatbot', desc: 'Context-aware assistant that knows your trip. Ask anything, modify plans, get local tips in real-time streaming.', color: 'from-indigo-500 to-blue-600', glow: 'rgba(99,102,241,0.3)' },
  { icon: Wallet, title: 'Smart Budget Optimizer', desc: 'Real-time expense tracking with AI-powered cost-saving suggestions and beautiful analytics dashboards.', color: 'from-emerald-500 to-teal-600', glow: 'rgba(16,185,129,0.3)' },
  { icon: FileDown, title: 'Premium PDF Export', desc: 'Generate stunning travel brochures with itineraries, maps, QR codes, and budget summaries.', color: 'from-orange-500 to-red-600', glow: 'rgba(249,115,22,0.3)' },
  { icon: Map, title: 'Interactive Map System', desc: 'Mapbox-powered exploration with animated routes, place markers, and drag-to-reorder itinerary locations.', color: 'from-sky-500 to-cyan-600', glow: 'rgba(14,165,233,0.3)' },
  { icon: Cloud, title: 'Weather-Aware Planning', desc: 'Auto-adjusts your itinerary based on forecasts. Never get caught in the rain with indoor alternatives ready.', color: 'from-blue-500 to-indigo-600', glow: 'rgba(59,130,246,0.3)' },
  { icon: Users, title: 'Group Trip Collaboration', desc: 'Real-time shared itineraries, expense splitting, group chat, and settlement calculations.', color: 'from-pink-500 to-rose-600', glow: 'rgba(236,72,153,0.3)' },
  { icon: Camera, title: 'OCR Receipt Scanner', desc: 'Snap a photo of any receipt and auto-extract amount, merchant, and category to your budget tracker.', color: 'from-amber-500 to-yellow-600', glow: 'rgba(245,158,11,0.3)' },
  { icon: Compass, title: 'Hidden Gems Engine', desc: 'AI discovers secret cafes, hidden viewpoints, and local food spots that guidebooks never mention.', color: 'from-teal-500 to-emerald-600', glow: 'rgba(20,184,166,0.3)' },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'Solo Traveler', avatar: 'PS', review: 'Planned my entire Europe trip in under 10 minutes. The AI understood exactly what I wanted — budget cafes, museums, hidden art spots. Absolutely mind-blowing.', rating: 5, trip: 'Europe · 21 Days' },
  { name: 'Arjun Mehta', role: 'Travel Blogger', avatar: 'AM', review: 'The PDF export looks like a professional travel brochure. My followers keep asking where I got it made. The hidden gems feature is incredibly accurate.', rating: 5, trip: 'Japan · 14 Days' },
  { name: 'Sneha Patel', role: 'Family Traveler', avatar: 'SP', review: 'Used the group expense splitting for our family of 8. Saved us hours of mental math. The weather-aware planning saved our Manali trip from being a disaster.', rating: 5, trip: 'Manali · 7 Days' },
  { name: 'Rohit Kumar', role: 'Budget Backpacker', avatar: 'RK', review: 'The budget optimizer is insane. It suggested switching one hotel and two activities that saved me ₹8,000 without killing the experience. Real money saver.', rating: 5, trip: 'Goa · 5 Days' },
];

const PRICING = [
  {
    name: 'Explorer',
    price: 0,
    period: 'Forever free',
    desc: 'Perfect for getting started',
    features: ['3 AI itineraries/month', 'Basic budget tracking', 'Map view', 'PDF export (watermarked)', 'Community support'],
    cta: 'Start Free',
    popular: false,
  },
  {
    name: 'Voyager',
    price: 299,
    period: '/month',
    desc: 'For serious travelers',
    features: ['Unlimited AI itineraries', 'Advanced budget optimizer', 'AI chatbot (unlimited)', 'Premium PDF export', 'Hidden gems engine', 'Weather integration', 'Group collaboration (up to 10)', 'OCR receipt scanner', 'Priority support'],
    cta: 'Start 7-day trial',
    popular: true,
  },
  {
    name: 'Nomad',
    price: 799,
    period: '/month',
    desc: 'For travel professionals',
    features: ['Everything in Voyager', 'Unlimited group members', 'Travel DNA system', 'Voice AI assistant', 'White-label PDF', 'API access', 'Dedicated account manager', 'Custom integrations'],
    cta: 'Contact Sales',
    popular: false,
  },
];

const STATS = [
  { value: '2M+', label: 'Trips Planned' },
  { value: '190+', label: 'Countries' },
  { value: '₹50Cr+', label: 'Budget Saved' },
  { value: '98%', label: 'Satisfaction Rate' },
];

function FeatureCard({ feature, index }) {
  const { icon: Icon, title, desc, color, glow } = feature;
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="glass-card rounded-2xl p-6 group cursor-default hover:border-white/15 transition-all duration-300"
      style={{ '--glow': glow }}
    >
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
        style={{ boxShadow: `0 0 20px ${glow}` }}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <h3 className="text-[15px] font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

const floatingCards = [
  { dest: 'Santorini', days: '7 Days', budget: '₹1.2L', tag: 'Beach + Culture', delay: 0 },
  { dest: 'Manali', days: '5 Days', budget: '₹18K', tag: 'Adventure', delay: 1.5 },
  { dest: 'Tokyo', days: '10 Days', budget: '₹2.5L', tag: 'City + Food', delay: 0.8 },
];

export default function LandingPage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActiveTestimonial(p => (p + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#080810] text-white overflow-x-hidden">
      <Navbar />

      {/* ─── Hero ─── */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#080810] via-[#0f0a1e] to-[#080810]" />
          <motion.div style={{ y: heroY }} className="absolute inset-0">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]" />
            <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px]" />
            <div className="absolute bottom-1/4 left-1/2 w-72 h-72 bg-violet-500/8 rounded-full blur-[90px]" />
          </motion.div>
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.015]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-sm font-medium mb-8"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Powered by GPT-4o · Used by 2M+ travelers</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-8xl font-extrabold leading-[1.05] mb-6 tracking-tight"
          >
            <span className="text-white">Plan Smarter.</span>
            <br />
            <span className="gradient-text">Travel Better.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AI generates your perfect itinerary in seconds. Optimize budgets, collaborate in real-time,
            and discover hidden gems that guidebooks never mention.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Link to="/signup">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group flex items-center gap-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-8 py-4 rounded-2xl shadow-glow hover:shadow-glow-lg transition-all duration-300"
              >
                <Sparkles className="w-4 h-4" />
                Start Planning Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </motion.button>
            </Link>
          </motion.div>

          {/* AI Input Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="max-w-2xl mx-auto glass-card rounded-2xl p-1 border border-white/10 mb-12"
          >
            <div className="flex items-center gap-3 p-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 text-left">
                <TypingDemo />
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex-shrink-0 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium px-4 py-2 rounded-xl"
              >
                Generate →
              </motion.button>
            </div>
          </motion.div>

          {/* Floating destination cards */}
          <div className="relative h-32 hidden md:block">
            {floatingCards.map((card, i) => (
              <motion.div
                key={i}
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, delay: card.delay, ease: 'easeInOut' }}
                className={`absolute glass-card rounded-2xl p-3 border border-white/10 text-left ${
                  i === 0 ? 'left-1/4 -translate-x-full' :
                  i === 1 ? 'left-1/2 -translate-x-1/2 top-4' :
                  'right-1/4 translate-x-full'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center">
                    <Plane className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{card.dest}</p>
                    <p className="text-xs text-white/40">{card.days} · {card.budget}</p>
                  </div>
                  <span className="ml-2 text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">{card.tag}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-white/20 to-transparent" />
        </motion.div>
      </section>

      {/* ─── Stats ─── */}
      <section className="py-16 border-y border-white/[0.05]">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-extrabold gradient-text-blue mb-2">{stat.value}</div>
              <div className="text-sm text-white/40">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-sm font-medium mb-4"
            >
              <Zap className="w-3.5 h-3.5" />
              Everything you need
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-extrabold text-white mb-4"
            >
              The complete travel
              <span className="gradient-text"> intelligence platform</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-lg text-white/40 max-w-xl mx-auto"
            >
              From first spark of inspiration to final expense split — every travel need, one platform.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((feature, i) => (
              <FeatureCard key={i} feature={feature} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── How it works ─── */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/3 to-transparent" />
        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Plan a trip in <span className="gradient-text">3 steps</span>
            </h2>
            <p className="text-white/40 text-lg">Your AI travel planner does the heavy lifting.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: Globe, title: 'Tell AI your dream', desc: 'Enter destination, budget, style, and interests. The more specific, the better your plan.', color: 'from-indigo-500 to-violet-600' },
              { step: '02', icon: Sparkles, title: 'AI builds your plan', desc: 'GPT-4 generates a complete day-by-day itinerary with activities, hotels, food, and costs.', color: 'from-violet-500 to-purple-600' },
              { step: '03', icon: Plane, title: 'Refine & explore', desc: 'Edit with AI, track expenses, collaborate with friends, and export your premium PDF.', color: 'from-purple-500 to-pink-600' },
            ].map(({ step, icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative"
              >
                <div className="glass-card rounded-2xl p-6 h-full border border-white/08">
                  <div className="flex items-start gap-4 mb-4">
                    <span className="text-xs font-bold text-white/20 leading-none pt-1">{step}</span>
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed">{desc}</p>
                </div>
                {i < 2 && (
                  <div className="hidden md:flex absolute top-1/2 -right-4 z-10 items-center justify-center">
                    <ChevronRight className="w-5 h-5 text-white/20" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Loved by <span className="gradient-text">travelers worldwide</span>
            </h2>
          </div>

          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonial}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.4 }}
                className="glass-card rounded-3xl p-8 md:p-10 border border-white/08"
              >
                <div className="flex gap-1 mb-6">
                  {[...Array(TESTIMONIALS[activeTestimonial].rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <blockquote className="text-xl md:text-2xl text-white/80 leading-relaxed mb-8 font-medium">
                  "{TESTIMONIALS[activeTestimonial].review}"
                </blockquote>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-lg font-bold text-white">
                      {TESTIMONIALS[activeTestimonial].avatar}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{TESTIMONIALS[activeTestimonial].name}</p>
                      <p className="text-sm text-white/40">{TESTIMONIALS[activeTestimonial].role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-indigo-400 font-medium">{TESTIMONIALS[activeTestimonial].trip}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex justify-center gap-2 mt-6">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTestimonial(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${i === activeTestimonial ? 'bg-indigo-500 w-6' : 'bg-white/20 hover:bg-white/40'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Pricing ─── */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/3 to-transparent" />
        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Simple, <span className="gradient-text">transparent pricing</span>
            </h2>
            <p className="text-white/40 text-lg">Start free. Scale as you travel.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PRICING.map((plan, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl p-6 ${plan.popular
                  ? 'bg-gradient-to-b from-indigo-500/20 to-purple-500/10 border-2 border-indigo-500/40'
                  : 'glass-card border border-white/08'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                  <p className="text-sm text-white/40 mb-4">{plan.desc}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-white">
                      {plan.price === 0 ? 'Free' : `₹${plan.price}`}
                    </span>
                    {plan.price > 0 && <span className="text-white/40 text-sm">{plan.period}</span>}
                  </div>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-white/70">
                      <Check className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/signup">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${plan.popular
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-glow hover:shadow-glow-lg'
                      : 'border border-white/15 text-white/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {plan.cta}
                  </motion.button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card rounded-3xl p-12 border border-indigo-500/20 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/5" />
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-glow">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-4xl font-extrabold text-white mb-4">
                Your next adventure awaits
              </h2>
              <p className="text-white/50 text-lg mb-8 max-w-lg mx-auto">
                Join 2 million travelers who plan smarter with TravelMind AI. Free to start, magical to use.
              </p>
              <Link to="/signup">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-10 py-4 rounded-2xl shadow-glow hover:shadow-glow-lg transition-all duration-300"
                >
                  <Sparkles className="w-4 h-4" />
                  Start Planning for Free
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
              <p className="text-sm text-white/30 mt-4">No credit card required · 7-day Pro trial</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.05] py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-white">TravelMind AI</span>
              <p className="text-xs text-white/30">Smart Trip Planning</p>
            </div>
          </div>
          <div className="flex gap-6 text-sm text-white/40">
            {['Privacy', 'Terms', 'Blog', 'Support'].map(l => (
              <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
            ))}
          </div>
          <p className="text-sm text-white/30">© 2025 TravelMind AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function TypingDemo() {
  const phrases = [
    "Plan a 7-day Rajasthan trip under ₹30,000",
    "I want adventure in Spiti Valley for 5 days",
    "Romantic Goa trip for 2, budget ₹25k each",
    "Solo backpacking Europe for 3 weeks",
  ];
  const [idx, setIdx] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [typing, setTyping] = useState(true);

  useEffect(() => {
    const phrase = phrases[idx];
    if (typing) {
      if (displayed.length < phrase.length) {
        const t = setTimeout(() => setDisplayed(phrase.slice(0, displayed.length + 1)), 50);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => setTyping(false), 1500);
        return () => clearTimeout(t);
      }
    } else {
      if (displayed.length > 0) {
        const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 25);
        return () => clearTimeout(t);
      } else {
        setIdx((idx + 1) % phrases.length);
        setTyping(true);
      }
    }
  }, [displayed, typing, idx]);

  return (
    <p className="text-sm text-white/70 text-left">
      {displayed}
      <span className="inline-block w-0.5 h-4 bg-indigo-400 ml-0.5 animate-pulse" />
    </p>
  );
}
