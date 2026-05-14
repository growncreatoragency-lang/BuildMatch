import Link from "next/link";
import { ArrowRight, Zap, Shield, Search, FileText, CheckCircle, TrendingUp, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const FEATURES = [
  {
    title: "AI Contract Search",
    description: "Search SAM.gov using plain English. No more complex filters or cryptic codes.",
    icon: Search,
  },
  {
    title: "AI Contract Analysis",
    description: "Get instant plain-English summaries, requirement breakdowns, and win probability assessments.",
    icon: Zap,
  },
  {
    title: "Proposal Writer",
    description: "Generate full proposal drafts tailored to your business profile in one click.",
    icon: FileText,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-slate-900 to-slate-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
              Win more federal contracts with <span className="text-blue-500">AI</span>
            </h1>
            <p className="text-xl text-slate-300 mb-8 leading-relaxed">
              GovWin AI helps small businesses find, analyze, and bid on SAM.gov contracts in minutes, not days.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/auth/signup"
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors text-lg"
              >
                Start for free
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Built for small business success</h2>
            <p className="mt-4 text-lg text-slate-600">Everything you need to navigate the federal marketplace.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            {FEATURES.map((f) => (
              <div key={f.title} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mb-6">
                  <f.icon size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                <p className="text-slate-600 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-8 md:p-12 text-center">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Simple, transparent pricing</h2>
              <div className="flex items-center justify-center gap-1 mb-6">
                <span className="text-5xl font-extrabold text-slate-900">$49</span>
                <span className="text-slate-500 text-xl">/month</span>
              </div>
              <ul className="text-left space-y-4 mb-10 max-w-xs mx-auto">
                <li className="flex items-center gap-3 text-slate-700">
                  <CheckCircle className="text-green-500" size={20} />
                  100 Contract Analyses
                </li>
                <li className="flex items-center gap-3 text-slate-700">
                  <CheckCircle className="text-green-500" size={20} />
                  50 Proposal Drafts
                </li>
                <li className="flex items-center gap-3 text-slate-700">
                  <CheckCircle className="text-green-500" size={20} />
                  Real-time SAM.gov alerts
                </li>
              </ul>
              <Link
                href="/auth/signup"
                className="block w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
