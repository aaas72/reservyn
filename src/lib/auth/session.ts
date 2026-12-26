/**
 * Authentication & RBAC boundary (Phase 3 ready).
 * Provides a typed session contract so UI and APIs can integrate Auth.js / OTP later.
 */

export type SessionRole = "BUYER" | "SELLER" | "ADMIN";

export interface UserSession {
  userId: string;
  name: string;
  role: SessionRole;
  isVerified: boolean;
}

export async function getDemoSession(): Promise<UserSession> {
  return {
    userId: "demo-buyer-1",
    name: "Rohan K. (Demo)",
    role: "BUYER",
    isVerified: true,
  };
}
