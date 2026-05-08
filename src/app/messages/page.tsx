import { redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentProfile, getConversations } from "@/lib/data";
import { MessageSquare, Clock } from "lucide-react";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export const metadata = { title: "Messages — BuildMatch" };

export default async function MessagesPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");

  const conversations = await getConversations(profile.id);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Messages</h1>

        {conversations.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="text-center py-16 px-6">
              <MessageSquare className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-slate-700">No conversations yet</h3>
              <p className="text-slate-500 text-sm mt-1">
                {profile.role === "poster"
                  ? "Accept a pitch to start a conversation with a builder."
                  : "Find a project and pitch to get the conversation started."}
              </p>
              <Link
                href={profile.role === "poster" ? "/projects/new" : "/projects"}
                className="mt-4 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors text-sm"
              >
                {profile.role === "poster" ? "Post a project" : "Browse projects"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
            {conversations.map((convo) => {
              const other = convo.other_participant;
              const initials = ((other?.full_name ?? other?.username ?? "?")[0] ?? "?").toUpperCase();

              return (
                <Link
                  key={convo.id}
                  href={`/messages/${convo.id}`}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {other?.avatar_url ? (
                      <img
                        src={other.avatar_url}
                        alt={other.full_name ?? other.username ?? "User"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-indigo-600 font-bold text-sm">{initials}</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <p className="font-semibold text-slate-900 text-sm truncate">
                        {other?.full_name ?? other?.username ?? "Unknown"}
                      </p>
                      <span className="text-xs text-slate-400 flex-shrink-0 flex items-center gap-1">
                        <Clock size={11} />
                        {timeAgo(convo.last_message_at)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 truncate">
                      {convo.last_message ?? "No messages yet"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
