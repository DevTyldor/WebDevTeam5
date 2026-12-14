export type SignupStatus = "Confirmed" | "Waiting";

export interface SessionSignup {
  id: string;
  sessionId: number;
  memberId: string;
  memberName?: string;
  status: SignupStatus;
  createdAt: string;
  gameId?: number;
}
