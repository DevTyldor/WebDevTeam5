import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Shelf } from "../../models/collections/Shelf.js";

const shelfRepository = AppDataSource.getRepository(Shelf);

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

export {
    getAllShelves,
    getShelfById,
    getPublicShelf
}
