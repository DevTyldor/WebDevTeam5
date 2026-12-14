import type { Request, Response } from "express";
import { In } from "typeorm";
import { AppDataSource } from "../../data-source.js";
import { Session } from "../../models/game_sessions/Session.js";
import { validateCreateSession, toSessionDto } from "../../dtos/session.dto.js";
import type { CreateSessionDto } from "../../dtos/session.dto.js";
import { User } from "../../models/User.js";
import { SessionGame } from "../../models/game_sessions/SessionGame.js";
import { SessionSignup } from "../../models/game_sessions/Signup.js";
const signupRepository = AppDataSource.getRepository(SessionSignup);
const userRepository = AppDataSource.getRepository(User);
const sessionRepository = AppDataSource.getRepository(Session);

import {
  isNonEmptyString,
  isValidSessionDate,
  isValidSessionTime,
  validateCapacity,
} from "../../validators/sessionValidators.js";

export async function canManageSession(req: Request, session: Session) {
  if (req.user?.role === "committee") return true;
  const user = await userRepository.findOneBy({ id: req.user!.id });
  return user !== null && session.host === user.name;
}

export async function getAllSessions(req: Request, res: Response) {
  const sessions = await sessionRepository.find({
    relations: {
      signups: true,
      games: true,
    },
  });

  const response = sessions.map(toSessionDto);
  res.status(200).json(response);
}

/*
 * get all member IDs from session DTO
 * Fetch username per member id
 * Return the session DTO with member names
 */
async function withMemberNames<T extends { signups?: { memberId: string }[] }>(
  dto: T,
): Promise<T> {
  const signups = dto.signups ?? [];
  if (signups.length === 0) return dto;

  const ids = [...new Set(signups.map((s) => Number(s.memberId)))].filter(
    Number.isInteger,
  );
  const users = await userRepository.find({ where: { id: In(ids) } });
  const names = new Map(users.map((u) => [String(u.id), u.name]));

  return {
    ...dto,
    signups: signups.map((s) => ({
      ...s,
      memberName: names.get(String(s.memberId)) ?? "Unknown member",
    })),
  };
}

export async function getSession(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  if (!paramId || !Number.isInteger(paramId)) {
    return res.status(400).json({ message: "Invalid session ID" });
  }

  const session = await sessionRepository.findOne({
    where: { id: paramId },
    relations: {
      games: true,
      signups: {
        game: true,
      },
    },
  });

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  return res.status(200).json(await withMemberNames(toSessionDto(session)));
}

export async function addSession(req: Request, res: Response) {
  const user = await userRepository.findOneBy({ id: req.user!.id });
  if (!user) return res.status(401).json({ message: "User not found" });

  req.body = { ...req.body, host: user.name };
  const validation = validateCreateSession(req.body);

  if (!validation.isValid) {
    return res.status(400).json({ errors: validation.errors });
  }

  const dto: CreateSessionDto = req.body;

  const session = sessionRepository.create({
    name: dto.name.trim(),
    description: dto.description.trim(),
    host: dto.host.trim(),
    date: dto.date,
    time: dto.time,
    place: dto.place.trim(),
    capacity: dto.capacity,
    status: "open",
  });

  const savedSession = await sessionRepository.save(session);
  console.log(`Successfully saved session: ${savedSession.name}`);
  return res.status(201).json(toSessionDto(savedSession));
}

export async function editSession(req: Request, res: Response) {
  const paramId = Number(req.params.id);

  if (!Number.isInteger(paramId) || paramId <= 0) {
    return res.status(400).json({ message: "Invalid session ID" });
  }

  let {
    host,
    date,
    time,
    place,
    capacity: unValidatedCapacity,
  } = req.body ?? {};

  if (!isNonEmptyString(host)) {
    return res.status(400).json({ message: "invalid host" });
  }

  if (!isValidSessionDate(date)) {
    return res.status(400).json({ message: "invalid date" });
  }

  if (!isValidSessionTime(time)) {
    return res.status(400).json({ message: "invalid time" });
  }

  const allowedPlaces = [
    "Club room",
    "Community centre",
    "Library meeting room",
    "Game café",
    "Home",
  ];

  if (!isNonEmptyString(place) || !allowedPlaces.includes(place.trim())) {
    return res.status(400).json({ message: "invalid place" });
  }
  const capacity = validateCapacity(unValidatedCapacity);

  if (capacity === null) {
    return res.status(400).json({ message: "invalid capacity" });
  }

  const session = await sessionRepository.findOneBy({ id: paramId });

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  if (!(await canManageSession(req, session))) {
    return res
      .status(403)
      .json({ message: "Only the host or committee can edit this session." });
  }

  if (session.status === "cancelled") {
    return res
      .status(403)
      .json({ message: "You are unauthorized to edit a cancelled session." });
  }

  await sessionRepository.update(paramId, {
    host: host.trim(),
    date,
    time,
    place: place.trim(),
    capacity,
  });

  // Use the new capacity when rebalancing
  session.capacity = capacity;
  await rebalanceSignups(session);

  return res.status(200).json(await loadSessionDto(paramId));
}

export async function cancelSession(req: Request, res: Response) {
  const paramId = Number(req.params.id);

  if (!Number.isInteger(paramId) || paramId <= 0) {
    return res.status(400).json({ message: "Invalid session ID" });
  }

  const session = await sessionRepository.findOneBy({ id: paramId });

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  if (!(await canManageSession(req, session))) {
    return res
      .status(403)
      .json({ message: "Only the host or committee can cancel this session." });
  }

  if (session.status === "cancelled") {
    return res.status(409).json({ message: "Session is already cancelled." });
  }

  await sessionRepository.update(paramId, {
    status: "cancelled",
  });

  return res.status(200).json({
    message: `Successfully cancelled session: ${session.name.trim()}`,
  });
}

export async function deleteSession(req: Request, res: Response) {
  const paramId = Number(req.params.id);

  if (!Number.isInteger(paramId) || paramId <= 0) {
    return res.status(400).json({ message: "Invalid session ID" });
  }

  const session = await sessionRepository.findOneBy({ id: paramId });

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  await sessionRepository.delete(session.id);

  return res
    .status(200)
    .json({ message: `Successfully deleted ${session.name}` });
}

async function loadSessionDto(id: number) {
  const session = await sessionRepository.findOne({
    where: { id },
    relations: { games: true, signups: { game: true } },
  });
  return session ? await withMemberNames(toSessionDto(session)) : null;
}

async function syncSessionStatus(session: Session) {
  if (session.status === "cancelled") return;
  const confirmed = await signupRepository.count({
    where: { session: { id: session.id }, status: "confirmed" },
  });
  const status = confirmed >= session.capacity ? "full" : "open";
  if (status !== session.status) {
    await sessionRepository.update(session.id, { status });
  }
}

/*
 * Makes the confirmed seats fit the capacity:
 * - too many confirmed: the most recently confirmed go back to waiting
 * - free seats: the earliest waiting signups are confirmed
 */
async function rebalanceSignups(session: Session) {
  if (session.status === "cancelled") return;

  const signups = await signupRepository.find({
    where: { session: { id: session.id } },
  });

  const confirmed = signups
    .filter((s) => s.status === "confirmed")
    .sort(
      (a, b) =>
        (b.confirmedAt ?? b.createdAt).localeCompare(
          a.confirmedAt ?? a.createdAt,
        ) || b.id - a.id,
    );

  const waiting = signups
    .filter((s) => s.status === "waiting")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);

  const excess = confirmed.length - session.capacity;

  if (excess > 0) {
    const demoted = confirmed.slice(0, excess);
    for (const signup of demoted) {
      signup.status = "waiting";
      signup.confirmedAt = null;
    }
    await signupRepository.save(demoted);
  } else if (excess < 0) {
    const now = new Date().toISOString();
    const promoted = waiting.slice(0, -excess);
    for (const signup of promoted) {
      signup.status = "confirmed";
      signup.confirmedAt = now;
    }
    await signupRepository.save(promoted);
  }

  await syncSessionStatus(session);
}

export async function addSignup(req: Request, res: Response) {
  const sessionId = Number(req.params.id);
  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    return res.status(400).json({ message: "Invalid session ID" });
  }

  const rawGameId = req.body?.gameId;
  const gameId =
    rawGameId === undefined || rawGameId === null || rawGameId === ""
      ? null
      : Number(rawGameId);
  if (gameId !== null && (!Number.isInteger(gameId) || gameId <= 0)) {
    return res.status(400).json({ message: "Invalid game ID" });
  }

  const session = await sessionRepository.findOne({
    where: { id: sessionId },
    relations: { games: true },
  });
  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }
  if (session.status === "cancelled") {
    return res
      .status(409)
      .json({ message: "This session has been cancelled." });
  }
  if (gameId !== null && !session.games.some((g) => g.id === gameId)) {
    return res
      .status(400)
      .json({ message: "Game is not part of this session." });
  }

  const memberId = String(req.user!.id);

  const existing = await signupRepository.findOne({
    where: { memberId, session: { id: sessionId } },
  });
  if (existing) {
    return res
      .status(409)
      .json({ message: "You are already signed up for this session." });
  }

  const confirmedCount = await signupRepository.count({
    where: { session: { id: sessionId }, status: "confirmed" },
  });

  const status = confirmedCount < session.capacity ? "confirmed" : "waiting";
  const now = new Date().toISOString();

  const signup = new SessionSignup(memberId, status, now);
  signup.session = session;
  signup.game = gameId ? ({ id: gameId } as SessionGame) : null;
  signup.confirmedAt = status === "confirmed" ? now : null;
  await signupRepository.save(signup);

  await syncSessionStatus(session);

  return res.status(201).json(await loadSessionDto(sessionId));
}

export async function cancelSignup(req: Request, res: Response) {
  const sessionId = Number(req.params.id);
  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    return res.status(400).json({ message: "Invalid session ID" });
  }

  const session = await sessionRepository.findOneBy({ id: sessionId });
  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  const signup = await signupRepository.findOne({
    where: { memberId: String(req.user!.id), session: { id: sessionId } },
  });
  if (!signup) {
    return res
      .status(404)
      .json({ message: "You are not signed up for this session." });
  }

  await signupRepository.delete(signup.id);

  await rebalanceSignups(session);

  return res.status(200).json(await loadSessionDto(sessionId));
}
