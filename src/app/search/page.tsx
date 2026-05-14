"use client";

import { useState } from "react";
import { Search, Send, FileText, ExternalLink, Bot, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import { searchContracts } from "@/lib/sam-api";
import { ContractOpportunity } from "@/lib/types";
import Link from "next/link";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ContractOpportunity[]>([]);
  const [chat, setChat] = useState<{ role: "user" | "bot"; content: string }[]>([]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    const userMsg = query;
    setQuery("");
    setChat((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const contracts = await searchContracts({ q: userMsg });
      setResults(contracts);
      setChat((prev) => [
        ...prev,
        {
          role: "bot",
          content: `I found ${contracts.length} matching contracts for "${userMsg}". Here are the top results:`,
        },
      ]);
    } catch (err) {
      setChat((prev) => [
        ...prev,
        { role: "bot", content: "Sorry, I encountered an error searching for contracts." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm min-h-[600px] flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
              <Bot size={24} />
            </div>
            <div>
              <h1 className="font-bold text-slate-900">AI Contract Scout</h1>
              <p className="text-xs text-slate-500">Search SAM.gov in plain English</p>
            </div>
          </div>

          {/* Chat Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {chat.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-500 mb-4">Try asking something like:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    "IT help desk contracts in Virginia",
                    "Cybersecurity opportunities in DC",
                    "Software development for NASA",
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => { setQuery(q); }}
                      className="text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-full transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chat.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-2xl ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-900"
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                </div>
              </div>
            ))}

            {results.length > 0 && (
              <div className="grid gap-4 mt-4">
                {results.map((contract) => (
                  <div
                    key={contract.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-slate-900 line-clamp-1">{contract.title}</h3>
                      <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded uppercase font-bold text-slate-500 shrink-0">
                        {contract.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-3 line-clamp-2">{contract.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-4 text-[10px] text-slate-400 font-medium">
                        <span>{contract.agency}</span>
                        <span>{contract.postedDate}</span>
                      </div>
                      <Link
                        href={`/contracts/${contract.id}`}
                        className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                      >
                        Analyze & Bid
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 p-4 rounded-2xl animate-pulse">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-slate-300 rounded-full" />
                    <div className="w-2 h-2 bg-slate-300 rounded-full" />
                    <div className="w-2 h-2 bg-slate-300 rounded-full" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <form onSubmit={handleSearch} className="p-4 border-t border-slate-100">
            <div className="relative">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search contracts..."
                className="w-full bg-slate-100 border-none rounded-xl pl-4 pr-12 py-3 text-sm focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
