import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import { getCurrentProfile } from "@/lib/data";
import OnboardingWizard from "@/components/OnboardingWizard";

export const metadata = { title: "Get started — BuildMatch" };

export default async function OnboardingPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");
  if (profile.onboarding_complete) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <Navbar />
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome to BuildMatch</h1>
          <p className="text-slate-500">Let&apos;s set up your profile — takes about 2 minutes.</p>
        </div>
        <OnboardingWizard profile={profile} />
      </div>
    </div>
  );
}
