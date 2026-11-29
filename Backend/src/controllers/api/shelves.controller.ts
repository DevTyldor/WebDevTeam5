import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Shelf } from "../../models/collections/Shelf.js";
import { ShelfGame } from "../../models/collections/ShelfGame.js";
import { CollectionRecord } from "../../models/collections/CollectionRecord.js";

const shelfRepository = AppDataSource.getRepository(Shelf);
const shelfGameRepository = AppDataSource.getRepository(ShelfGame);
const recordRepository = AppDataSource.getRepository(CollectionRecord);

const me = "Stefano";

async function getAllShelves(req: Request, res: Response) {
  const shelves = await shelfRepository.find({
    where: { owner: me },
    relations: { shelfGames: { game: true } },
  });
  res.json(shelves);
}

async function getShelfById(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const shelf = await shelfRepository.findOne({
    where: { id: paramId, owner: me },
    relations: { shelfGames: { game: true } },
  });
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }
  res.json(shelf);
}

async function getPublicShelf(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const shelf = await shelfRepository.findOne({
    where: { id: paramId, isPublic: true },
    relations: { shelfGames: { game: true } },
  });
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }
  res.json(shelf);
}

async function addShelf(req: Request, res: Response) {
  const name = req.body.name;
  const isPublic = req.body.isPublic === true;
  let description = req.body.description;
  if (!description) {
    description = "";
  }

  if (!name) {
    res.status(400).json({ message: "Name is required" });
    return;
  }

  const newShelf = shelfRepository.create({
    owner: me,
    name: name,
    description: description,
    isPublic: isPublic,
  });
  const savedShelf = await shelfRepository.save(newShelf);
  console.log(`New shelf saved with id ${savedShelf.id}`);
  res.status(201).json(savedShelf);
}

async function addGameToShelf(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const gameId = Number(req.body.gameId);
  if (!paramId || isNaN(paramId) || !gameId || isNaN(gameId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const shelf = await shelfRepository.findOneBy({ id: paramId, owner: me });
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }

  const record = await recordRepository.findOne({
    where: { owner: me, game: { id: gameId } },
    relations: { game: true },
  });
  if (!record || !record.game) {
    res.status(404).json({ message: "Game is not in your collection" });
    return;
  }

  const existing = await shelfGameRepository.findOneBy({ shelf: { id: paramId }, game: { id: gameId } });
  if (existing) {
    res.status(409).json({ message: "Game is already on this shelf" });
    return;
  }

  const newShelfGame = shelfGameRepository.create({
    shelf: shelf,
    game: record.game,
  });
  const savedShelfGame = await shelfGameRepository.save(newShelfGame);
  res.status(201).json(savedShelfGame);
}

async function deleteShelf(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const shelf = await shelfRepository.findOneBy({ id: paramId, owner: me });
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }

  await shelfGameRepository.delete({ shelf: { id: paramId } });
  await shelfRepository.delete({ id: paramId });

  res.json({ message: "Shelf deleted" });
}

export {
    getAllShelves,
    getShelfById,
    getPublicShelf,
    addShelf,
    addGameToShelf,
    deleteShelf
}
