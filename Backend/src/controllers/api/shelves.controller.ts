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

export {
    getAllShelves,
    getShelfById,
    getPublicShelf,
    addShelf
}
