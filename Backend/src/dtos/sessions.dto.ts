export type SessionStatus = "open" | "full" | "closed" | "cancelled";
export type SignupStatus = string;


export interface CreateSessionGameDto {
  name: string;
  minPlayers: number;
  maxPlayers: number;
  enoughPlayers?: boolean;
}

export type UpdateSessionGameDto = Partial<CreateSessionGameDto>;

export interface SessionGameDto {
  id: number;
  name: string;
  minPlayers: number;
  maxPlayers: number;
  enoughPlayers: boolean;
}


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
  status: SignupStatus;
  createdAt: string;
  sessionId: number;
  gameId: number | null;
}


export interface CreateSessionDto {
  name: string;
  description: string;
  host: string;
  date: string;
  time: string;
  place: string;
  capacity: number;
  status?: SessionStatus;
  games?: CreateSessionGameDto[];
}

export type UpdateSessionDto = Partial<Omit<CreateSessionDto, "games">>;

export interface SessionDto {
  id: number;
  name: string;
  description: string;
  host: string;
  date: string;
  time: string;
  place: string;
  capacity: number;
  status: string;
  games: SessionGameDto[];
  signups: SessionSignupDto[];
}

export type SessionSummaryDto = Omit<SessionDto, "games" | "signups"> & {
  gameCount: number;
  signupCount: number;
};

export interface CreateParticipantDto {
  name: string;
  game: string;
}

export interface ParticipantDto {
  id: number;
  name: string;
  game: string;
}

import type { Session } from "../models/game_sessions/Session.js";
import type { SessionGame } from "../models/game_sessions/SessionGame.js";
import type { SessionSignup } from "../models/game_sessions/Signup.js";

export function toSessionGameDto(game: SessionGame): SessionGameDto {
  return {
    id: game.id,
    name: game.name,
    minPlayers: game.minPlayers,
    maxPlayers: game.maxPlayers,
    enoughPlayers: game.enoughPlayers,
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

export function toSessionDto(session: Session): SessionDto {
  return {
    id: session.id,
    name: session.name,
    description: session.description,
    host: session.host,
    date: session.date,
    time: session.time,
    place: session.place,
    capacity: session.capacity,
    status: session.status,
    games: (session.games ?? []).map(toSessionGameDto),
    signups: (session.signups ?? []).map((s) => toSessionSignupDto(s, session.id)),
  };
}