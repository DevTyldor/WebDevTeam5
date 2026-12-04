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