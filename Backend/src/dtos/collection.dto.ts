export interface CreateRecordDto {
  gameId: number;
  status: string;
  note?: string;
}

export interface UpdateRecordDto {
  status?: string;
  rating?: number;
  note?: string;
}

export interface RecordResponseDto {
  id: number;
  owner: {
    id: number;
    name: string;
  };
  game: {
    id: number;
    title: string;
    image: string;
  };
  status: string;
  plays: number;
  rating: number;
  note: string;
}

export function validateCreateRecord(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (dto.gameId === undefined || typeof dto.gameId !== "number") {
    errors.push("Game ID is required and must be a number");
  }

  if (dto.status !== "Not played yet" && dto.status !== "In progress") {
    errors.push("Status must be Not played yet or In progress");
  }

  if (dto.note !== undefined && typeof dto.note !== "string") {
    errors.push("Note must be a string");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}

export function validateUpdateRecord(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (dto.status !== undefined) {
    if (dto.status !== "Not played yet" && dto.status !== "In progress" && dto.status !== "Played") {
      errors.push("Status must be Not played yet, In progress or Played");
    }
  }

  if (dto.rating !== undefined) {
    if (!Number.isInteger(dto.rating)) {
      errors.push("Rating must be a whole number");
    } else if (dto.rating < 1 || dto.rating > 5) {
      errors.push("Rating must be between 1 and 5");
    }
  }

  if (dto.note !== undefined && typeof dto.note !== "string") {
    errors.push("Note must be a string");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}
