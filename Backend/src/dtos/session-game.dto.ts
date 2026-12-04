import type { SessionGame } from "../models/game_sessions/SessionGame.js";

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

export function toSessionGameDto(game: SessionGame): SessionGameDto {
  return {
    id: game.id,
    name: game.name,
    minPlayers: game.minPlayers,
    maxPlayers: game.maxPlayers,
    enoughPlayers: game.enoughPlayers,
  };
}