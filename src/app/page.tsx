import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Zap, Shield, DollarSign, Star, CheckCircle, TrendingUp, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProjectCard from "@/components/ProjectCard";
import BuilderCard from "@/components/BuilderCard";
import { getProjects, getBuilders } from "@/lib/data";

const STATS = [
  { label: "Builder fee", value: "0%", icon: DollarSign, color: "text-emerald-500" },
  { label: "Active builders", value: "2,400+", icon: Users, color: "text-indigo-500" },
  { label: "Projects posted", value: "850+", icon: TrendingUp, color: "text-violet-500" },
  { label: "Avg. match time", value: "< 24h", icon: Zap, color: "text-amber-500" },
];

const HOW_IT_WORKS_CLIENT = [
  { step: "1", title: "Post your project", body: "Describe what you need, set a budget, and specify the skills required. Takes 5 minutes." },
  { step: "2", title: "Review proposals", body: "Browse proposals from vetted builders. Check their live demos, repos, and shipped work — not just reviews." },
  { step: "3", title: "Ship with confidence", body: "Funds are held in escrow. Release payment when you're happy. Transparent dispute resolution if anything goes wrong." },
];

const HOW_IT_WORKS_BUILDER = [
  { step: "1", title: "Build your proof profile", body: "Link your GitHub, live demos, and shipped projects. Skill speaks louder than a star rating." },
  { step: "2", title: "Apply to projects", body: "Browse open projects, filter by tech stack, and send proposals. No pay-to-apply, no featured placement fees." },
  { step: "3", title: "Get paid, keep it all", body: "Zero platform fee for builders. You invoice what you agreed. Funds release on milestone completion." },
];

const TESTIMONIALS = [
  {
    quote: "I shipped 4 projects in my first month. Clients here actually read my GitHub instead of asking how many 5-star reviews I have.",
    name: "Alex Chen",
    role: "Full-Stack Builder",
    avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=alexchen",
    earned: "$12,400",
  },
  {
    quote: "We found a builder who had already built something almost identical to what we needed. Demo was live, code was clean. Hired in 2 hours.",
    name: "Jordan Wright",
    role: "Startup Founder",
    avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=jordanwright",
    saved: "$0 in platform fees",
  },
  {
    quote: "As a vibe coder, platforms like Upwork wouldn't take me seriously. BuildMatch lets my shipped apps do the talking.",
    name: "Sarah Kim",
    role: "React Specialist",
    avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=sarahkim",
    earned: "$8,200",
  },
];

export default async function HomePage() {
  const [allProjects, allBuilders] = await Promise.all([
    getProjects({ status: "open" }),
    getBuilders(),
  ]);
  const featuredProjects = allProjects.slice(0, 3);
  const featuredBuilders = allBuilders.slice(0, 3);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(99,102,241,0.3)_0%,_transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(139,92,246,0.2)_0%,_transparent_60%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-sm font-medium px-3 py-1.5 rounded-full mb-6">
              <Zap size={14} />
              Built for vibe coders & freelancers
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6">
              Where builders
              <br />
              <span className="text-gradient">get paid.</span>
            </h1>

            <p className="text-xl text-slate-300 mb-8 leading-relaxed max-w-2xl">
              No gatekeeping. No race to the bottom. Prove your skill through{" "}
              <strong className="text-white">shipped work</strong> — live demos, real repos, verified
              builds. <strong className="text-white">0% fees</strong> for builders, ever.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/auth/signup"
                className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors text-base"
              >
                Start building
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors text-base"
              >
                Browse projects
              </Link>
            </div>

            <p className="text-slate-400 text-sm mt-4">
              Free to join. No credit card. No pay-to-win.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className={`text-3xl font-extrabold ${stat.color}`}>{stat.value}</p>
                <p className="text-slate-400 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              How BuildMatch works
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Simple for both sides. No hidden steps, no mysterious algorithms.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* For clients */}
            <div>
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 text-sm font-semibold px-3 py-1.5 rounded-full border border-emerald-200 mb-6">
                <Users size={14} />
                For clients
              </div>
              <div className="space-y-5">
                {HOW_IT_WORKS_CLIENT.map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-1">{item.title}</h4>
                      <p className="text-slate-500 text-sm leading-relaxed">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* For builders */}
            <div>
              <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-semibold px-3 py-1.5 rounded-full border border-indigo-200 mb-6">
                <Zap size={14} />
                For builders
              </div>
              <div className="space-y-5">
                {HOW_IT_WORKS_BUILDER.map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="w-8 h-8 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-1">{item.title}</h4>
                      <p className="text-slate-500 text-sm leading-relaxed">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Open projects</h2>
              <p className="text-slate-500 mt-1">Ready for proposals right now</p>
            </div>
            <Link
              href="/projects"
              className="text-indigo-600 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Builders */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Top builders</h2>
              <p className="text-slate-500 mt-1">Proven by shipped work, not star ratings</p>
            </div>
            <Link
              href="/builders"
              className="text-indigo-600 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {featuredBuilders.map((builder) => (
              <BuilderCard key={builder.id} builder={builder} />
            ))}
          </div>
        </div>
      </section>

      {/* Why BuildMatch */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Why not just use Upwork?</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              We built this because every other platform is broken for modern builders.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: DollarSign,
                color: "text-emerald-400",
                bg: "bg-emerald-500/10",
                title: "Keep every dollar",
                body: "Upwork takes 20%. Fiverr takes 20%. We take 0%. Your $95/hr is your $95/hr — not $76 after fees.",
              },
              {
                icon: Shield,
                color: "text-blue-400",
                bg: "bg-blue-500/10",
                title: "Proof over hype",
                body: "No fake reviews, no pay-to-rank, no years of building a profile. Link your live demos and repos. Let the work speak.",
              },
              {
                icon: CheckCircle,
                color: "text-violet-400",
                bg: "bg-violet-500/10",
                title: "Vibe-coder native",
                body: "Built with AI tools in mind. Showcase what you've shipped with Cursor, Claude, v0, or Lovable. This is the marketplace for the next generation of builders.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white/5 border border-white/10 rounded-2xl p-6"
              >
                <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <item.icon size={20} className={item.color} />
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">What builders say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6"
              >
                <div className="flex mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed mb-5 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="relative w-9 h-9 rounded-full overflow-hidden bg-indigo-100">
                    <Image src={t.avatar} alt={t.name} fill className="object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                  {t.earned && (
                    <span className="ml-auto text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold">
                      Earned {t.earned}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
            Ready to ship?
          </h2>
          <p className="text-indigo-200 text-lg mb-8">
            Join 2,400+ builders earning on their own terms. Free forever, zero fees.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signup"
              className="inline-flex items-center justify-center gap-2 bg-white text-indigo-700 font-bold px-8 py-4 rounded-xl hover:bg-indigo-50 transition-colors text-base"
            >
              Join as a builder
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/projects/new"
              className="inline-flex items-center justify-center gap-2 bg-indigo-500/40 border border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-indigo-500/60 transition-colors text-base"
            >
              Post a project
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
