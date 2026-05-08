import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MessageThread from "@/components/MessageThread";
import { getCurrentProfile, getConversation, getMessages } from "@/lib/data";
import { markMessagesRead } from "@/lib/actions/messages";
import { ArrowLeft } from "lucide-react";

interface Props {
  params: Promise<{ conversationId: string }>;
}

export default async function ConversationPage({ params }: Props) {
  const { conversationId } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");

  const [convo, messages] = await Promise.all([
    getConversation(conversationId, profile.id),
    getMessages(conversationId),
  ]);

  if (!convo) notFound();

  // Mark messages from the other participant as read on page load
  await markMessagesRead(conversationId);

  const other = convo.other_participant;
  const initials = ((other?.full_name ?? other?.username ?? "?")[0] ?? "?").toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-4 mb-4">
          <Link
            href="/messages"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 flex-shrink-0"
          >
            <ArrowLeft size={14} />
            Messages
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden flex-shrink-0">
              {other?.avatar_url ? (
                <img
                  src={other.avatar_url}
                  alt={other.full_name ?? "User"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-indigo-600 font-bold text-sm">{initials}</span>
              )}
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm leading-tight">
                {other?.full_name ?? other?.username ?? "Unknown"}
              </p>
              {other?.username && (
                <Link
                  href={`/builders/${other.id}`}
                  className="text-xs text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  @{other.username}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Thread — client component handles realtime + sending */}
        <MessageThread
          conversationId={conversationId}
          currentUserId={profile.id}
          initialMessages={messages}
          otherParticipant={other ?? null}
        />
      </div>

      <Footer />
    </div>
  );
}
