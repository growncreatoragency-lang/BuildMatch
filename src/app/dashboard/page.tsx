import { redirect } from "next/navigation";
import {
  Search,
  FileText,
  TrendingUp,
  Calendar,
  ArrowRight,
  CheckCircle,
  Building2,
  Clock
} from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getCurrentProfile, getSavedProposals } from "@/lib/data";
import { searchContracts } from "@/lib/sam-api";

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");
  if (!profile.onboarding_complete) redirect("/onboarding");

  // Get matches based on NAICS code
  const matches = await searchContracts({
    naicsCode: profile.naics_codes[0],
    limit: 5
  });

  const savedProposals = await getSavedProposals();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Welcome back, {profile.full_name}</h1>
            <p className="text-slate-500 mt-1">{profile.company_name} • {profile.location}</p>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition-colors shadow-sm"
          >
            <Search size={18} />
            Find New Contracts
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Matches */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp size={20} className="text-blue-600" />
                Live Matches for {profile.naics_codes[0]}
              </h2>
            </div>

            <div className="space-y-4">
              {matches.map((contract) => (
                <Link
                  key={contract.id}
                  href={`/contracts/${contract.id}`}
                  className="block bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-300 transition-all shadow-sm hover:shadow-md"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {contract.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                        {contract.agency} • ID: {contract.id}
                      </p>
                    </div>
                    <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded uppercase">
                      95% Match
                    </span>
                  </div>

                  <div className="flex items-center gap-6 text-xs text-slate-400 font-medium">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={14} />
                      Due: {contract.responseDeadLine || "Open"}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock size={14} />
                      Posted: {contract.postedDate}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Right Column: Stats & Saved Proposals */}
          <div className="space-y-8">
            {/* Stats Card */}
            <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-xl overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
              <h3 className="font-bold mb-6 text-sm uppercase tracking-widest text-slate-400">Monthly Usage</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span>Analyses Used</span>
                    <span>{profile.analyses_used} / 100</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500"
                      style={{ width: `${(profile.analyses_used / 100) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span>Proposals Generated</span>
                    <span>{profile.proposals_used} / 50</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{ width: `${(profile.proposals_used / 50) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Saved Proposals */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FileText size={18} className="text-blue-600" />
                Saved Proposals
              </h3>
              <div className="space-y-3">
                {savedProposals.length === 0 ? (
                  <p className="text-sm text-slate-400 italic py-4">No proposals drafted yet.</p>
                ) : (
                  savedProposals.map((prop) => (
                    <div
                      key={prop.id}
                      className="group flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {prop.contract_title}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Drafted {new Date(prop.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Link
                        href={`/contracts/${prop.contract_id}`}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
