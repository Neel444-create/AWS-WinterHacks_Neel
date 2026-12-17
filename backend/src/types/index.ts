// TypeScript types for WinterWarden backend
export interface User {
  userId: string;
  email: string;
  name: string;
  phone: string;
  role: "volunteer" | "vulnerable";
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
  lastCheckin: string | null;
  status: string;
}

export interface Checkin {
  checkinId: string;
  userId: string;
  vulnerableUserId: string;
  timestamp: string;
  response: string;
  resourceNeed: string | null;
  aiSummary: string | null;
  createdAt: string;
}

export interface Resource {
  resourceId: string;
  type: string;
  description: string;
  quantity: number;
  latitude: number | null;
  longitude: number | null;
  postedBy: string;
  claimedBy: string | null;
  expiry: string;
  status: string;
  createdAt: string;
}

export interface Match {
  matchId: string;
  vulnerableUserId: string;
  volunteerId: string;
  status: string;
  createdAt: string;
  completedAt: string | null;
}

export interface BedrockAnalysis {
  riskLevel: "low" | "medium" | "high";
  summary: string;
  actionNeeded: "none" | "followup" | "urgent";
}

export interface WellnessCallResponse {
  script: string;
  model: string;
}