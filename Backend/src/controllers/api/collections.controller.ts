import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { CollectionRecord } from "../../models/collections/CollectionRecord.js";
import { Shelf } from "../../models/collections/Shelf.js";
import { ShelfGame } from "../../models/collections/ShelfGame.js";
import { Game } from "../../models/Game.js";
import { User } from "../../models/User.js";
import { validateCreateRecord, type CreateRecordDto, type RecordResponseDto } from "../../dtos/collection.dto.js";

const recordRepository = AppDataSource.getRepository(CollectionRecord);
const shelfRepository = AppDataSource.getRepository(Shelf);
const shelfGameRepository = AppDataSource.getRepository(ShelfGame);
const gameRepository = AppDataSource.getRepository(Game);
const userRepository = AppDataSource.getRepository(User);

async function countInProgress(userId: number) {
  const inProgress = await recordRepository.find({
    where: { owner: { id: userId }, status: "In progress" },
  });
  return inProgress.length;
}

async function findRecord(id: number, userId: number) {
  const record = await recordRepository.findOne({
    where: { id: id, owner: { id: userId } },
    relations: { game: true, owner: true },
  });
  return record;
}


// helper functie die een record uit de database om zet naar de RecordResponseDto
// Zo sturen we van de owner alleen id en naam terug en nooit de password hash
function toRecordResponse(record: CollectionRecord) {
  const response: RecordResponseDto = {
    id: record.id,
    owner: {
      id: record.owner?.id || 0,
      name: record.owner?.name || "",
    },
    game: {
      id: record.game?.id || 0,
      title: record.game?.title || "",
    },
    status: record.status,
    plays: record.plays,
    rating: record.rating,
    note: record.note,
  };
  return response;
}

async function getAllRecords(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const filters: any = { owner: { id: userId } };
  if (req.query.status) {
    filters.status = req.query.status;
  }

  const records = await recordRepository.find({
    where: filters,
    relations: { game: true, owner: true },
  });

  const response: RecordResponseDto[] = records.map((record) => toRecordResponse(record));
  res.json(response);
}

async function getRecordById(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const record = await findRecord(paramId, userId);
  if (!record) {
    res.status(404).json({ message: "Record not found" });
    return;
  }
  res.json(toRecordResponse(record));
}

async function addRecord(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const validation = validateCreateRecord(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const dto: CreateRecordDto = req.body;
  const gameId = dto.gameId;
  const status = dto.status;
  let note = dto.note;
  if (!note) {
    note = "";
  }

  const game = await gameRepository.findOneBy({ id: gameId });
  if (!game) {
    res.status(404).json({ message: "Game not found" });
    return;
  }

  const existing = await recordRepository.findOneBy({ owner: { id: userId }, game: { id: gameId } });
  if (existing) {
    res.status(409).json({ message: "This game is already in your collection" });
    return;
  }

  const inProgress = await countInProgress(userId);
  if (status === "In progress" && inProgress >= 3) {
    res.status(409).json({ message: "You already have 3 games in progress" });
    return;
  }

  const owner = await userRepository.findOneBy({ id: userId });
  if (!owner) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const newRecord = recordRepository.create({
    owner: owner,
    game: game,
    status: status,
    plays: 0,
    rating: 0,
    note: note,
  });
  const savedRecord = await recordRepository.save(newRecord);
  console.log(`New record saved with id ${savedRecord.id}`);
  res.status(201).json(toRecordResponse(savedRecord));
}

async function addPlay(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const record = await findRecord(paramId, userId);
  if (!record) {
    res.status(404).json({ message: "Record not found" });
    return;
  }

  record.plays = record.plays + 1;
  if (record.plays === 1) {
    record.status = "Played";
  }
  const savedRecord = await recordRepository.save(record);
  res.json(toRecordResponse(savedRecord));
}

async function updateStatus(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  const status = req.body.status;
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  if (status !== "Not played yet" && status !== "In progress" && status !== "Played") {
    res.status(400).json({ message: "Status must be Not played yet, In progress or Played" });
    return;
  }

  const record = await findRecord(paramId, userId);
  if (!record) {
    res.status(404).json({ message: "Record not found" });
    return;
  }

  if (status === "Played" && record.plays === 0) {
    res.status(400).json({ message: "Add a play first" });
    return;
  }

  const inProgress = await countInProgress(userId);
  const alreadyInProgress = record.status === "In progress";
  if (status === "In progress" && !alreadyInProgress && inProgress >= 3) {
    res.status(409).json({ message: "You already have 3 games in progress" });
    return;
  }

  record.status = status;
  const savedRecord = await recordRepository.save(record);
  res.json(toRecordResponse(savedRecord));
}

async function updateRating(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  const rating = Number(req.body.rating);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  if (isNaN(rating) || rating < 1 || rating > 5) {
    res.status(400).json({ message: "Rating must be between 1 and 5" });
    return;
  }

  const record = await findRecord(paramId, userId);
  if (!record) {
    res.status(404).json({ message: "Record not found" });
    return;
  }

  if (record.status !== "Played") {
    res.status(400).json({ message: "You can only rate a played game" });
    return;
  }

  record.rating = rating;
  const savedRecord = await recordRepository.save(record);
  res.json(toRecordResponse(savedRecord));
}

async function deleteRecord(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const record = await findRecord(paramId, userId);
  if (!record || !record.game) {
    res.status(404).json({ message: "Record not found" });
    return;
  }

  const shelves = await shelfRepository.find({ where: { owner: { id: userId } } });
  for (const shelf of shelves) {
    await shelfGameRepository.delete({ shelf: { id: shelf.id }, game: { id: record.game.id } });
  }
  await recordRepository.delete({ id: paramId });

  res.json({ message: "Game removed from collection" });
}

export {
    getAllRecords,
    getRecordById,
    addRecord,
    addPlay,
    updateStatus,
    updateRating,
    deleteRecord
}
