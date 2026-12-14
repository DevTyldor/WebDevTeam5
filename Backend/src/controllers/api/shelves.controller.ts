import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Shelf } from "../../models/collections/Shelf.js";
import { ShelfGame } from "../../models/collections/ShelfGame.js";
import { CollectionRecord } from "../../models/collections/CollectionRecord.js";
import { User } from "../../models/User.js";
import { validateCreateShelf, validateUpdateShelf, validateAddShelfGame, type CreateShelfDto, type UpdateShelfDto, type AddShelfGameDto, type ShelfResponseDto } from "../../dtos/shelf.dto.js";

const shelfRepository = AppDataSource.getRepository(Shelf);
const shelfGameRepository = AppDataSource.getRepository(ShelfGame);
const recordRepository = AppDataSource.getRepository(CollectionRecord);
const userRepository = AppDataSource.getRepository(User);

async function findShelf(id: number, userId: number) {
  const shelf = await shelfRepository.findOne({
    where: { id: id, owner: { id: userId } },
    relations: { owner: true, shelfGames: { game: true } },
  });
  return shelf;
}

// helper functie die een shelf uit de database om zet naar de ShelfResponseDto
// De games op de shelf worden een simpele lijst met alleen id en titel
function toShelfResponse(shelf: Shelf) {
  let shelfGames = shelf.shelfGames;
  if (!shelfGames) {
    shelfGames = [];
  }

  const response: ShelfResponseDto = {
    id: shelf.id,
    owner: {
      id: shelf.owner?.id || 0,
      name: shelf.owner?.name || "",
    },
    name: shelf.name,
    description: shelf.description,
    isPublic: shelf.isPublic,
    games: shelfGames.map((shelfGame) => ({
      id: shelfGame.game?.id || 0,
      title: shelfGame.game?.title || "",
      image: shelfGame.game?.image || "",
    })),
  };
  return response;
}

async function getAllShelves(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const shelves = await shelfRepository.find({
    where: { owner: { id: userId } },
    relations: { owner: true, shelfGames: { game: true } },
  });

  const response: ShelfResponseDto[] = shelves.map((shelf) => toShelfResponse(shelf));
  res.json(response);
}

async function getShelfById(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const shelf = await findShelf(paramId, userId);
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }
  res.json(toShelfResponse(shelf));
}

async function getAllPublicShelves(req: Request, res: Response) {
  const shelves = await shelfRepository.find({
    where: { isPublic: true },
    relations: { owner: true, shelfGames: { game: true } },
  });

  const response: ShelfResponseDto[] = shelves.map((shelf) => toShelfResponse(shelf));
  res.json(response);
}

async function getPublicShelf(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const shelf = await shelfRepository.findOne({
    where: { id: paramId, isPublic: true },
    relations: { owner: true, shelfGames: { game: true } },
  });
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }
  res.json(toShelfResponse(shelf));
}

async function addShelf(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const validation = validateCreateShelf(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const dto: CreateShelfDto = req.body;
  const name = dto.name;
  const isPublic = dto.isPublic === true;
  let description = dto.description;
  if (!description) {
    description = "";
  }

  const owner = await userRepository.findOneBy({ id: userId });
  if (!owner) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const newShelf = shelfRepository.create({
    owner: owner,
    name: name,
    description: description,
    isPublic: isPublic,
  });
  const savedShelf = await shelfRepository.save(newShelf);
  console.log(`New shelf saved with id ${savedShelf.id}`);
  res.status(201).json(toShelfResponse(savedShelf));
}

async function updateShelf(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const validation = validateUpdateShelf(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const shelf = await findShelf(paramId, userId);
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }

  const dto: UpdateShelfDto = req.body;

  if (dto.name !== undefined) {
    shelf.name = dto.name;
  }

  if (dto.description !== undefined) {
    shelf.description = dto.description;
  }

  if (dto.isPublic !== undefined) {
    shelf.isPublic = dto.isPublic;
  }

  const savedShelf = await shelfRepository.save(shelf);
  res.json(toShelfResponse(savedShelf));
}

async function addGameToShelf(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const validation = validateAddShelfGame(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const dto: AddShelfGameDto = req.body;
  const gameId = dto.gameId;

  const shelf = await shelfRepository.findOneBy({ id: paramId, owner: { id: userId } });
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }

  const record = await recordRepository.findOne({
    where: { owner: { id: userId }, game: { id: gameId } },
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
  await shelfGameRepository.save(newShelfGame);

  const updatedShelf = await findShelf(paramId, userId);
  if (!updatedShelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }
  res.status(201).json(toShelfResponse(updatedShelf));
}

async function removeGameFromShelf(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  const gameId = Number(req.params.gameId);
  if (!paramId || isNaN(paramId) || !gameId || isNaN(gameId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const shelf = await shelfRepository.findOneBy({ id: paramId, owner: { id: userId } });
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }

  const shelfGame = await shelfGameRepository.findOneBy({ shelf: { id: paramId }, game: { id: gameId } });
  if (!shelfGame) {
    res.status(404).json({ message: "Game is not on this shelf" });
    return;
  }

  await shelfGameRepository.delete({ id: shelfGame.id });

  res.status(204).send();
}

async function deleteShelf(req: Request, res: Response) {
  const userId = Number(req.user?.id);
  const paramId = Number(req.params.id);
  if (!paramId || isNaN(paramId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const shelf = await shelfRepository.findOneBy({ id: paramId, owner: { id: userId } });
  if (!shelf) {
    res.status(404).json({ message: "Shelf not found" });
    return;
  }

  await shelfGameRepository.delete({ shelf: { id: paramId } });
  await shelfRepository.delete({ id: paramId });

  res.status(204).send();
}

export {
    getAllShelves,
    getShelfById,
    getAllPublicShelves,
    getPublicShelf,
    addShelf,
    updateShelf,
    addGameToShelf,
    removeGameFromShelf,
    deleteShelf
}
