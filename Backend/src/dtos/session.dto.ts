import type { Session } from "../models/game_sessions/Session.js";
import { type CreateSessionGameDto, type SessionGameDto, toSessionGameDto } from "./session-game.dto.js";
import { type SessionSignupDto, toSessionSignupDto } from "./signup.dto.js";

export type SessionStatus = "open" | "full" | "closed" | "cancelled";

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
