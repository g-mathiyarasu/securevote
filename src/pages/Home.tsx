import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Users, BarChart3, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 mb-6 border border-indigo-100">
                Telangana State Assembly Elections 2026
              </span>
              <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-zinc-900 mb-6 leading-tight">
                Empowering <span className="text-indigo-600">Telangana</span> Through Secure Voting
              </h1>
              <p className="text-lg text-zinc-600 mb-10 leading-relaxed">
                A tamper-proof online voting system for the citizens of Telangana. 
                Participate in the democratic process with complete security, anonymity, and real-time transparency.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 group"
                >
                  Get Started Now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/results"
                  className="w-full sm:w-auto px-8 py-4 bg-white text-zinc-900 border border-zinc-200 rounded-xl font-semibold hover:bg-zinc-50 transition-all flex items-center justify-center gap-2"
                >
                  View Live Results
                  <BarChart3 className="w-5 h-5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Background Decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-0 opacity-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-400 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-zinc-50 border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<ShieldCheck className="w-8 h-8 text-indigo-600" />}
              title="Secure Authentication"
              description="Multi-factor authentication with OTP verification ensures only registered voters can access the system."
            />
            <FeatureCard
              icon={<Zap className="w-8 h-8 text-indigo-600" />}
              title="Real-time Results"
              description="Watch the election unfold in real-time with our live dashboard featuring interactive charts and graphs."
            />
            <FeatureCard
              icon={<Users className="w-8 h-8 text-indigo-600" />}
              title="Voter Anonymity"
              description="Advanced encryption protocols guarantee that your vote remains private and cannot be traced back to you."
            />
          </div>
        </div>
      </section>

      {/* Social Proof / Stats */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-sm font-semibold text-zinc-500 uppercase tracking-widest mb-12">Trusted by Organizations Worldwide</h2>
          <div className="flex flex-wrap justify-center items-center gap-12 opacity-40 grayscale">
             {/* Placeholders for logos */}
             <div className="text-2xl font-bold">VOTE-CORP</div>
             <div className="text-2xl font-bold">GLOBAL-ELECT</div>
             <div className="text-2xl font-bold">SECURE-GOV</div>
             <div className="text-2xl font-bold">TRUST-NET</div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="p-8 bg-white rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-all"
    >
      <div className="mb-6">{icon}</div>
      <h3 className="text-xl font-bold text-zinc-900 mb-3">{title}</h3>
      <p className="text-zinc-600 leading-relaxed">{description}</p>
    </motion.div>
  );
}
