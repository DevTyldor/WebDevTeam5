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

export function validateCreateSessionGame(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (dto.name === undefined || typeof dto.name !== "string") {
    errors.push("Name is required and must be a string");
  }

  if (dto.minPlayers === undefined || typeof dto.minPlayers !== "number") {
    errors.push("minPlayers is required and must be a number");
  }

  if (dto.maxPlayers === undefined || typeof dto.maxPlayers !== "number") {
    errors.push("maxPlayers is required and must be a number");
  }

  if(isNaN(dto.minPlayers) || isNaN(dto.maxPlayers) || dto.minPlayers < 1 || dto.maxPlayers < 1){
    errors.push("Min and max players must be positive numbers");
  }

  if(dto.minPlayers >= dto.maxPlayers){
    errors.push("MinPlayers must be below max players");
  }

  if(dto.enoughPlayers !== undefined){
    if(typeof dto.enoughPlayers !== "boolean"){
      errors.push("Enoughplayers must be a boolean if included");
    }
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}
