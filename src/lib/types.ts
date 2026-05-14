export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  company_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  naics_codes: string[];
  certifications: string[];
  subscription_status: "free" | "pro";
  analyses_used: number;
  proposals_used: number;
  onboarding_complete: boolean;
  created_at: string;
}

export interface ContractOpportunity {
  id: string; // noticeId or solNum
  title: string;
  agency: string;
  postedDate: string;
  responseDeadLine: string | null;
  type: string;
  location: string | null;
  naicsCode: string | null;
  description: string | null;
  link: string;
}

export interface ContractAnalysis {
  summary: string;
  eligibility: string;
  requirements: string[];
  winProbability: number;
  reasoning: string;
}

export interface ProposalDraft {
  executiveSummary: string;
  qualifications: string;
  technicalApproach: string;
  whyUs: string;
}

export interface SavedProposal {
  id: string;
  user_id: string;
  contract_id: string;
  contract_title: string;
  content: ProposalDraft;
  created_at: string;
}

export const CERTIFICATIONS = [
  "8(a) Business Development",
  "HUBZone",
  "SDVOSB",
  "WOSB",
  "EDWOSB",
  "Veteran-Owned Small Business",
  "Minority-Owned Business",
] as const;

export type Certification = (typeof CERTIFICATIONS)[number];
