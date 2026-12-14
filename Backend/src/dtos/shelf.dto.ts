export interface CreateShelfDto {
  name: string;
  description?: string;
  isPublic?: boolean;
}

export interface UpdateShelfDto {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

export interface AddShelfGameDto {
  gameId: number;
}

export interface ShelfResponseDto {
  id: number;
  owner: {
    id: number;
    name: string;
  };
  name: string;
  description: string;
  isPublic: boolean;
  games: {
    id: number;
    title: string;
    image: string;
  }[];
}

export function validateCreateShelf(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!dto.name || typeof dto.name !== "string") {
    errors.push("Name is required and must be a string");
  } else if (dto.name.length < 2) {
    errors.push("Name must be at least 2 characters long");
  }

  if (dto.description !== undefined && typeof dto.description !== "string") {
    errors.push("Description must be a string");
  }

  if (dto.isPublic !== undefined && typeof dto.isPublic !== "boolean") {
    errors.push("isPublic must be true or false");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}

export function validateUpdateShelf(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (dto.name !== undefined) {
    if (typeof dto.name !== "string") {
      errors.push("Name must be a string");
    } else if (dto.name.length < 2) {
      errors.push("Name must be at least 2 characters long");
    }
  }

  if (dto.description !== undefined && typeof dto.description !== "string") {
    errors.push("Description must be a string");
  }

  if (dto.isPublic !== undefined && typeof dto.isPublic !== "boolean") {
    errors.push("isPublic must be true or false");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}

export function validateAddShelfGame(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (dto.gameId === undefined || typeof dto.gameId !== "number") {
    errors.push("Game ID is required and must be a number");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}
