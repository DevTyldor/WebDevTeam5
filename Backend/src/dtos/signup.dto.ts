import type { SessionSignup } from "../models/game_sessions/Signup.js";

export type SignupStatus = string;

export interface CreateSessionSignupDto {
  memberId: string;
  gameId?: number | null;
}

export interface UpdateSessionSignupDto {
  status?: SignupStatus;
  gameId?: number | null;
}

export interface SessionSignupDto {
  id: number;
  memberId: string;
  memberName?: string;
  status: SignupStatus;
  createdAt: string;
  sessionId: number;
  gameId: number | null;
}

export function validateCreateSignup(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (dto.memberId === undefined || typeof dto.memberId !== "number") {
    errors.push("MemberId is required and must be a number");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}

export function toSessionSignupDto(signup: SessionSignup, sessionId: number): SessionSignupDto {
  return {
    id: signup.id,
    memberId: signup.memberId,
    status: signup.status,
    createdAt: signup.createdAt,
    sessionId,
    gameId: signup.game ? signup.game.id : null,
  };
}
