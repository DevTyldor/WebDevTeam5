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

export function validateCreateSession(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (dto.name === undefined || typeof dto.name !== "string") {
    errors.push("Name is required and must be a string");
  }

  if (dto.description === undefined || typeof dto.description !== "string") {
    errors.push("Description is required and must be a string");
  }

  if (dto.host === undefined || typeof dto.host !== "string") {
    errors.push("Host is required and must be a string");
  }

  if (dto.date === undefined || typeof dto.date !== "string") {
    errors.push("Date is required and must be a string");
  }

  if (dto.time === undefined || typeof dto.time !== "string") {
    errors.push("Time is required and must be a string");
  }

  if (dto.place === undefined || typeof dto.place !== "string") {
    errors.push("Place is required and must be a string");
  }

  if (dto.capacity === undefined || typeof dto.capacity !== "number") {
    errors.push("Capacity is required and must be a number");
  }

  if(isNaN(dto.capacity) || dto.capacity < 1){
    errors.push("Capacity must be a positive number");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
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
