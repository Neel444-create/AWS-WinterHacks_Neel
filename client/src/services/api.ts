import type {
  User,
  Checkin,
  Resource,
  BedrockAnalysis,
  WellnessCallResponse,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not configured in .env.local");
}

const TOKEN_KEY = "winterwarden.idToken";

export interface LoginResponse {
  accessToken: string;
  idToken: string;
  refreshToken?: string;
  expiresIn: number;
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  method: "GET" | "POST" = "GET",
  body?: unknown,
  authenticated = true
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const token = getAuthToken();

  if (authenticated) {
    if (!token) {
      throw new Error("Please log in to continue.");
    }
    headers.Authorization = token;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.error || result.message || `API request failed (${response.status})`
    );
  }

  return result as T;
}

const get = <T>(path: string) => request<T>(path);

const post = <T>(
  path: string,
  body: unknown,
  authenticated = true
) => request<T>(path, "POST", body, authenticated);

// Authentication

export const signup = (data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: "volunteer" | "vulnerable";
  latitude?: number;
  longitude?: number;
}) =>
  post<{ userId: string; message: string }>(
    "/auth/signup",
    data,
    false
  );

export const login = (email: string, password: string) =>
  post<LoginResponse>(
    "/auth/login",
    { email, password },
    false
  );

export const getProfile = () => get<User>("/users/me");

// Check-ins

export const createCheckin = (data: {
  vulnerableUserId?: string;
  response: string;
  resourceNeed?: string;
  aiSummary?: string;
}) =>
  post<{ checkinId: string }>("/checkins", data);

export const getCheckins = () => get<Checkin[]>("/checkins");

// Resources

export const createResource = (data: {
  type: string;
  description: string;
  quantity: number;
  latitude?: number;
  longitude?: number;
  expiryHours?: number;
}) =>
  post<{ resourceId: string }>("/resources", data);

export const listResources = () => get<Resource[]>("/resources");

export const claimResource = (resourceId: string) =>
  post<{ claimed: boolean; resourceId: string }>(
    `/resources/${resourceId}/claim`,
    { resourceId }
  );

// Matching

export const listVulnerable = () =>
  get<User[]>("/matches/vulnerable");

export const listVolunteers = () =>
  get<User[]>("/matches/volunteers");

// AI

export const generateWellnessCall = (
  vulnerableUserName: string,
  context?: string
) =>
  post<WellnessCallResponse>("/ai/wellness-call", {
    vulnerableUserName,
    context,
  });

export const analyzeCheckin = (response: string) =>
  post<BedrockAnalysis>("/ai/analyze-checkin", { response });