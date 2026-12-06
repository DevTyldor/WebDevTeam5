export interface CreateGameDto {
  title: string;
  publisher: string;
  releaseYear: number;
  category: string;
  minPlayers: number;
  maxPlayers: number;
  playingTime: number;
  image?: string;
}

export function validateCreateGame(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!dto.title || typeof dto.title !== "string") {
    errors.push("Title is required and must be a string");
  }

  if (!dto.publisher || typeof dto.publisher !== "string") {
    errors.push("Publisher is required and must be a string");
  }

  if (dto.releaseYear === undefined || typeof dto.releaseYear !== "number") {
    errors.push("Release year is required and must be a number");
  }

  if (!dto.category || typeof dto.category !== "string") {
    errors.push("Category is required and must be a string");
  }

  if (dto.minPlayers === undefined || typeof dto.minPlayers !== "number") {
    errors.push("Minimum players is required and must be a number");
  } else if (dto.minPlayers < 1) {
    errors.push("Minimum players must be at least 1");
  }

  if (dto.maxPlayers === undefined || typeof dto.maxPlayers !== "number") {
    errors.push("Maximum players is required and must be a number");
  } else if (dto.maxPlayers < dto.minPlayers) {
    errors.push("Maximum players must be at least the minimum players");
  }

  if (dto.playingTime === undefined || typeof dto.playingTime !== "number") {
    errors.push("Playing time is required and must be a number");
  } else if (dto.playingTime < 1) {
    errors.push("Playing time must be at least 1 minute");
  }

  if (dto.image !== undefined && typeof dto.image !== "string") {
    errors.push("Image must be a string");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}
