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
  const maxReleaseYear = new Date().getFullYear() + 1;

  if (!dto.title || typeof dto.title !== "string") {
    errors.push("Title is required and must be a string");
  }

  if (!dto.publisher || typeof dto.publisher !== "string") {
    errors.push("Publisher is required and must be a string");
  }

  if (!Number.isInteger(dto.releaseYear)) {
    errors.push("Release year is required and must be a whole number");
  } else if (dto.releaseYear < 1800 || dto.releaseYear > maxReleaseYear) {
    errors.push(`Release year must be between 1800 and ${maxReleaseYear}`);
  }

  if (!dto.category || typeof dto.category !== "string") {
    errors.push("Category is required and must be a string");
  }

  if (!Number.isInteger(dto.minPlayers)) {
    errors.push("Minimum players is required and must be a whole number");
  } else if (dto.minPlayers < 1) {
    errors.push("Minimum players must be at least 1");
  }

  if (!Number.isInteger(dto.maxPlayers)) {
    errors.push("Maximum players is required and must be a whole number");
  } else if (dto.maxPlayers < dto.minPlayers) {
    errors.push("Maximum players must be at least the minimum players");
  }

  if (!Number.isInteger(dto.playingTime)) {
    errors.push("Playing time is required and must be a whole number");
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
