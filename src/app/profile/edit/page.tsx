import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentProfile } from "@/lib/data";
import ProfileEditForm from "@/components/ProfileEditForm";

export const metadata = { title: "Edit Profile — BuildMatch" };

export default async function ProfileEditPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Edit profile</h1>
        <p className="text-slate-500 text-sm mb-8">Keep your profile up to date to attract better project matches.</p>
        <ProfileEditForm profile={profile} />
      </div>
      <Footer />
    </div>
  );
}
