export type UserRole = "builder" | "poster";

export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  skills: string[];
  hourly_rate: number | null;
  portfolio_url: string | null;
  github_url: string | null;
  location: string | null;
  tools: string[];
  projects_shipped: number;
  onboarding_complete: boolean;
  follower_count: number;
  following_count: number;
  created_at: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  budget_min: number;
  budget_max: number;
  skills_needed: string[];
  category: string | null;
  status: "open" | "in_progress" | "completed";
  poster_id: string;
  poster?: Profile;
  deadline: string | null;
  pitch_count: number;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Pitch {
  id: string;
  project_id: string;
  project?: Project;
  builder_id: string;
  builder?: Profile;
  message: string;
  proposed_rate: number | null;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: "new_pitch" | "pitch_accepted" | "pitch_rejected" | "new_message";
  title: string;
  body: string | null;
  reference_id: string | null;
  actor_id: string | null;
  actor?: Profile;
  read_at: string | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  participant_1: string;
  participant_2: string;
  project_id: string | null;
  last_message: string | null;
  last_message_at: string;
  created_at: string;
  other_participant?: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender?: Profile;
  content: string;
  read_at: string | null;
  created_at: string;
}

export interface ShowcasePost {
  id: string;
  builder_id: string;
  builder?: Profile;
  title: string;
  description: string;
  image_url: string | null;
  live_url: string | null;
  github_url: string | null;
  skills_used: string[];
  likes_count: number;
  created_at: string;
}

export const CATEGORIES = [
  "Web Development",
  "Mobile",
  "AI / Machine Learning",
  "Browser Extensions",
  "Bots & Automation",
  "Automation",
  "Design",
  "Backend",
  "Data",
  "DevOps",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const VIBE_TOOLS = [
  "Cursor",
  "Claude",
  "v0",
  "Lovable",
  "Bolt",
  "Replit",
  "Figma AI",
  "Windsurf",
  "GitHub Copilot",
] as const;

export type VibeTool = (typeof VIBE_TOOLS)[number];
