export interface SessionGame {
  id: number;
  name: string;
  minPlayers: number;
  maxPlayers: number;
  enoughPlayers: boolean;
}