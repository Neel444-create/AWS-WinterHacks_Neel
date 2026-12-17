// API client for WinterWarden frontend
import { API } from "aws-amplify";
import type { User, Checkin, Resource, BedrockAnalysis, WellnessCallResponse } from "../types";

const API_NAME = "winterwarden-api";

async function get<T>(path: string): Promise<T> {
  return API.get(API_NAME, path) as Promise<T>;
}

async function post<T>(path: string, body: any): Promise<T> {
  return API.post(API_NAME, path, { body }) as Promise<T>;
}

// Auth
export const signup = (data: { name: string; email: string; phone: string; role: "volunteer" | "vulnerable"; latitude?: number; longitude?: number }) =>
  post("/auth/signup", data);

export const login = (email: string, password: string) =>
  post("/auth/login", { email, password });

export const getProfile = () =>
  get<User>("/users/me");

// Check-ins
export const createCheckin = (data: { vulnerableUserId?: string; response: string; resourceNeed?: string; aiSummary?: string }) =>
  post<{ checkinId: string }>("/checkins", data);

export const getCheckins = () =>
  get<Checkin[]>("/checkins");

// Resources
export const createResource = (data: { type: string; description: string; quantity: number; latitude?: number; longitude?: number; expiryHours?: number }) =>
  post<{ resourceId: string }>("/resources", data);

export const listResources = () =>
  get<Resource[]>("/resources");

// Matching
export const listVulnerable = () =>
  get<User[]>("/matches/vulnerable");

export const listVolunteers = () =>
  get<User[]>("/matches/volunteers");

// AI
export const generateWellnessCall = (vulnerableUserName: string, context?: string) =>
  post<WellnessCallResponse>("/ai/wellness-call", { vulnerableUserName, context });

export const analyzeCheckin = (response: string) =>
  post<BedrockAnalysis>("/ai/analyze-checkin", { response });