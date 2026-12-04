export interface CreateParticipantDto {
  name: string;
  game: string;
}

export interface ParticipantDto {
  id: number;
  name: string;
  game: string;
}

export function validateCreateParticipant(dto: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (dto.name === undefined || typeof dto.name !== "string") {
    errors.push("Name is required and must be a string");
  }

  if (dto.game === undefined || typeof dto.game !== "string") {
    errors.push("Game is required and must be a string");
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
}
