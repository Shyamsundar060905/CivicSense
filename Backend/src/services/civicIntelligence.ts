import { IssueInput } from "../interfaces/issue.interface";

type SeverityLevel = "low" | "medium" | "high" | "critical";

export interface CivicIntelligenceResult {
  priority: "low" | "medium" | "high";
  severityScore: number;
  severityLevel: SeverityLevel;
  aiConfidence: number;
  smartTags: string[];
  department: string;
  estimatedResolutionHours: number;
  escalationRisk: number;
  aiSummary: string;
  aiRecommendation: string;
}

const categoryProfiles: Record<
  string,
  {
    baseScore: number;
    department: string;
    tags: string[];
    eta: number;
    recommendation: string;
  }
> = {
  pothole: {
    baseScore: 62,
    department: "Roads and Mobility Department",
    tags: ["road-safety", "infrastructure", "mobility"],
    eta: 36,
    recommendation:
      "Dispatch road inspection crew, barricade the affected stretch, and schedule asphalt patching.",
  },
  garbage: {
    baseScore: 46,
    department: "Solid Waste Management",
    tags: ["sanitation", "public-health", "waste"],
    eta: 24,
    recommendation:
      "Assign sanitation crew, clear waste, disinfect the area, and monitor repeat dumping.",
  },
  streetlight: {
    baseScore: 42,
    department: "Electrical Maintenance",
    tags: ["lighting", "public-safety", "maintenance"],
    eta: 48,
    recommendation:
      "Verify feeder line status and replace faulty lamp, fuse, or control unit.",
  },
  water_leak: {
    baseScore: 68,
    department: "Water Supply and Sewerage Board",
    tags: ["water-loss", "utility", "public-health"],
    eta: 18,
    recommendation:
      "Isolate the line, inspect pressure loss, and deploy repair team with traffic support.",
  },
  accident: {
    baseScore: 82,
    department: "Traffic Police and Emergency Response",
    tags: ["traffic", "emergency", "safety"],
    eta: 4,
    recommendation:
      "Escalate to traffic control, send emergency response, and mark the area as high risk.",
  },
  fire: {
    baseScore: 94,
    department: "Fire and Emergency Services",
    tags: ["emergency", "life-safety", "critical"],
    eta: 1,
    recommendation:
      "Trigger emergency escalation and notify fire services immediately.",
  },
  fallen_tree: {
    baseScore: 58,
    department: "Parks and Disaster Response",
    tags: ["obstruction", "storm-response", "public-safety"],
    eta: 12,
    recommendation:
      "Dispatch clearing crew and check for electrical or traffic hazards.",
  },
};

const urgentTerms = [
  "hospital",
  "school",
  "fire",
  "injury",
  "accident",
  "flood",
  "flooding",
  "children",
  "danger",
  "emergency",
  "blocked",
  "sewage",
  "main road",
  "traffic",
  "night",
  "smell",
];

const spamTerms = ["test", "fake", "asdf", "dummy", "random"];

const clamp = (value: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, value));

const toSeverityLevel = (score: number): SeverityLevel => {
  if (score >= 85) return "critical";
  if (score >= 65) return "high";
  if (score >= 40) return "medium";
  return "low";
};

const toPriority = (score: number): "low" | "medium" | "high" => {
  if (score >= 65) return "high";
  if (score >= 40) return "medium";
  return "low";
};

const sentence = (text: string) =>
  text
    .replace(/\s+/g, " ")
    .trim()
    .split(/[.!?]/)
    .find(Boolean)
    ?.slice(0, 180);

export const analyzeIssue = (issue: IssueInput): CivicIntelligenceResult => {
  const profile =
    categoryProfiles[issue.category || ""] ||
    ({
      baseScore: 45,
      department: "Urban Response Cell",
      tags: ["civic-issue", "field-verification"],
      eta: 48,
      recommendation:
        "Route to ward officer for field verification and department assignment.",
    } as const);

  const text = `${issue.title} ${issue.description} ${issue.location}`.toLowerCase();
  const urgencyBoost = urgentTerms.reduce(
    (score, term) => score + (text.includes(term) ? 5 : 0),
    0,
  );
  const imageBoost = Math.min((issue.images?.length || 0) * 4, 12);
  const detailBoost = issue.description && issue.description.length > 160 ? 6 : 0;
  const spamPenalty = spamTerms.some((term) => text.includes(term)) ? 18 : 0;
  const severityScore = clamp(
    profile.baseScore + urgencyBoost + imageBoost + detailBoost - spamPenalty,
  );
  const severityLevel = toSeverityLevel(severityScore);
  const priority = toPriority(severityScore);
  const escalationRisk = clamp(
    severityScore + (text.includes("hospital") ? 10 : 0) + (priority === "high" ? 8 : 0),
  );
  const aiConfidence = clamp(
    58 + (issue.category ? 12 : 0) + Math.min((issue.images?.length || 0) * 6, 18) + detailBoost,
  );
  const smartTags = Array.from(
    new Set([
      ...profile.tags,
      ...urgentTerms.filter((term) => text.includes(term)).slice(0, 4),
      severityLevel,
    ]),
  );

  return {
    priority,
    severityScore,
    severityLevel,
    aiConfidence,
    smartTags,
    department: profile.department,
    estimatedResolutionHours: Math.max(
      1,
      Math.round(profile.eta * (priority === "high" ? 0.65 : priority === "low" ? 1.4 : 1)),
    ),
    escalationRisk,
    aiSummary:
      sentence(issue.description) ||
      `${issue.title || "Reported civic issue"} requiring ${profile.department} attention.`,
    aiRecommendation: profile.recommendation,
  };
};
