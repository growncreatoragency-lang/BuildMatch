import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ExternalLink, Calendar, MapPin, Building2, Shield, Info, TrendingUp, Sparkles, CheckCircle } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ProposalGenerator from "@/components/ProposalGenerator";
import { searchContracts } from "@/lib/sam-api";
import { analyzeContract } from "@/lib/ai-service";
import { getCurrentProfile } from "@/lib/data";

interface Props {
  params: { id: string };
}

export default async function ContractDetailPage({ params }: Props) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");

  // In a real app, we'd fetch specific contract by ID
  const contracts = await searchContracts({});
  const contract = contracts.find(c => c.id === params.id) || contracts[0];

  if (!contract) return notFound();

  const analysis = await analyzeContract(contract);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-12">
        <Link
          href="/search"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-8 font-medium transition-colors"
        >
          <ArrowLeft size={16} />
          Back to search
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Contract Details & AI Analysis */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full uppercase tracking-wider">
                  {contract.type}
                </span>
                <span className="text-slate-400 text-xs font-medium">ID: {contract.id}</span>
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 mb-6">{contract.title}</h1>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    <Building2 size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Agency</p>
                    <p className="text-sm font-medium">{contract.agency}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    <Calendar size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Response Deadline</p>
                    <p className="text-sm font-medium">{contract.responseDeadLine || "Not specified"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Location</p>
                    <p className="text-sm font-medium">{contract.location || "Multiple"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    <Shield size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">NAICS Code</p>
                    <p className="text-sm font-medium">{contract.naicsCode}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Analysis */}
            <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Sparkles size={120} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-6 text-blue-400">
                  <Sparkles size={20} />
                  <h2 className="font-bold uppercase tracking-widest text-sm">AI Contract Analysis</h2>
                </div>

                <div className="space-y-8">
                  <section>
                    <h3 className="text-lg font-bold mb-2">Plain English Summary</h3>
                    <p className="text-slate-300 leading-relaxed">{analysis.summary}</p>
                  </section>

                  <section>
                    <h3 className="text-lg font-bold mb-2">Who Can Apply</h3>
                    <p className="text-slate-300 leading-relaxed">{analysis.eligibility}</p>
                  </section>

                  <section>
                    <h3 className="text-lg font-bold mb-3">Key Requirements</h3>
                    <ul className="grid sm:grid-cols-2 gap-3">
                      {analysis.requirements.map((req, i) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-300 bg-white/5 p-3 rounded-xl border border-white/10">
                          <CheckCircle className="text-blue-500 shrink-0" size={16} />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            </div>

            {/* Proposal Writer Section */}
            <div id="proposal-section" className="pt-8 border-t border-slate-200">
              <ProposalGenerator contract={contract} profile={profile} />
            </div>
          </div>

          {/* Right Column: Sidebar */}
          <div className="space-y-6">
            {/* Win Probability */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4 text-slate-900">
                <TrendingUp size={20} className="text-blue-600" />
                <h3 className="font-bold">Win Probability</h3>
              </div>
              <div className="text-center py-6">
                <div className="inline-flex items-center justify-center w-32 h-32 rounded-full border-8 border-blue-50 relative mb-4">
                  <div
                    className="absolute inset-0 rounded-full border-8 border-blue-600 border-t-transparent -rotate-45"
                    style={{ clipPath: `polygon(0 0, 100% 0, 100% ${analysis.winProbability}%, 0 ${analysis.winProbability}%)` }}
                  />
                  <span className="text-4xl font-black text-slate-900">{analysis.winProbability}%</span>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed px-4">
                  {analysis.reasoning}
                </p>
              </div>
            </div>

            {/* Official Source */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Info size={18} className="text-slate-400" />
                Official Source
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                View the original solicitation and all attachments on SAM.gov.
              </p>
              <a
                href={contract.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold py-3 rounded-xl transition-colors"
              >
                Open SAM.gov
                <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
