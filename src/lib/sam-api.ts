import { ContractOpportunity } from "./types";

const SAM_API_BASE = "https://api.sam.gov/opportunities/v2/search";
const API_KEY = process.env.SAM_API_KEY || "sample_key";

export async function searchContracts(params: {
  q?: string;
  naicsCode?: string;
  limit?: number;
}): Promise<ContractOpportunity[]> {
  // In a real app, we'd fetch from SAM.gov
  // For this demo, we'll return mock data if no API key is set
  if (API_KEY === "sample_key") {
    return getMockContracts(params.q, params.naicsCode);
  }

  try {
    const searchParams = new URLSearchParams({
      api_key: API_KEY,
      limit: (params.limit || 10).toString(),
      status: "active",
    });

    if (params.q) searchParams.set("q", params.q);
    if (params.naicsCode) searchParams.set("naicsCode", params.naicsCode);

    const res = await fetch(`${SAM_API_BASE}?${searchParams.toString()}`);
    const data = await res.json();

    return (data.opportunitiesData || []).map((opp: any) => ({
      id: opp.noticeId || opp.solicitationNumber,
      title: opp.title,
      agency: opp.agencyId || "Federal Government",
      postedDate: opp.postedDate,
      responseDeadLine: opp.responseDeadLine,
      type: opp.type,
      location: opp.officeAddress?.city,
      naicsCode: opp.naicsCode,
      description: opp.description,
      link: opp.uiLink,
    }));
  } catch (error) {
    console.error("SAM API Error:", error);
    return getMockContracts(params.q, params.naicsCode);
  }
}

function getMockContracts(q?: string, naics?: string): ContractOpportunity[] {
  const allMocks: ContractOpportunity[] = [
    {
      id: "1001",
      title: "IT Help Desk Support Services",
      agency: "Department of Defense",
      postedDate: "2024-05-15",
      responseDeadLine: "2024-06-15",
      type: "Combined Synopsis/Solicitation",
      location: "Arlington, VA",
      naicsCode: "541513",
      description: "Provide comprehensive IT help desk support for the Pentagon's administrative offices.",
      link: "https://sam.gov/opp/1001",
    },
    {
      id: "1002",
      title: "Cybersecurity Audit and Compliance",
      agency: "Department of Homeland Security",
      postedDate: "2024-05-10",
      responseDeadLine: "2024-06-20",
      type: "Presolicitation",
      location: "Washington, DC",
      naicsCode: "541519",
      description: "Annual cybersecurity audit and NIST compliance assessment for DHS headquarters.",
      link: "https://sam.gov/opp/1002",
    },
    {
      id: "1003",
      title: "Cloud Migration Strategy",
      agency: "General Services Administration",
      postedDate: "2024-05-18",
      responseDeadLine: "2024-07-01",
      type: "Sources Sought",
      location: "Remote",
      naicsCode: "541512",
      description: "Developing a multi-cloud migration strategy for legacy GSA systems.",
      link: "https://sam.gov/opp/1003",
    }
  ];

  return allMocks.filter(m => {
    if (q && !m.title.toLowerCase().includes(q.toLowerCase())) return false;
    if (naics && m.naicsCode !== naics) return false;
    return true;
  });
}
