import { redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentProfile, getNotifications } from "@/lib/data";
import { timeAgo } from "@/lib/utils";
import { Bell, CheckCheck } from "lucide-react";
import MarkAllReadButton from "@/components/MarkAllReadButton";

export const metadata = { title: "Notifications — BuildMatch" };

const TYPE_ICON: Record<string, string> = {
  new_pitch: "📩",
  pitch_accepted: "✅",
  pitch_rejected: "❌",
  new_message: "💬",
};

export default async function NotificationsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");

  const notifications = await getNotifications(profile.id);
  const unread = notifications.filter((n) => !n.read_at);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
            {unread.length > 0 && (
              <p className="text-sm text-slate-500 mt-0.5">{unread.length} unread</p>
            )}
          </div>
          {unread.length > 0 && <MarkAllReadButton />}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-700">You&apos;re all caught up</h3>
            <p className="text-slate-500 text-sm mt-1">We&apos;ll notify you when something needs your attention.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <Link
                key={n.id}
                href={n.reference_id ? `/projects/${n.reference_id}` : "/dashboard"}
                className={`block bg-white rounded-xl border p-4 hover:border-indigo-300 transition-all ${
                  n.read_at ? "border-slate-200" : "border-indigo-200 bg-indigo-50/30"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl shrink-0" role="img" aria-label={n.type}>
                    {TYPE_ICON[n.type] ?? "🔔"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-medium ${n.read_at ? "text-slate-700" : "text-slate-900"}`}>
                        {n.title}
                      </p>
                      {!n.read_at && (
                        <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                      )}
                    </div>
                    {n.body && (
                      <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{n.body}</p>
                    )}
                    <p className="text-xs text-slate-400 mt-1.5">{timeAgo(n.created_at)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
