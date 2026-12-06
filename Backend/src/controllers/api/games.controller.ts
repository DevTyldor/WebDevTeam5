import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Game } from "../../models/Game.js";

const gameRepository = AppDataSource.getRepository(Game);

async function getAllGames(req: Request, res: Response) {
  const games = await gameRepository.find();
  res.json(games);
}

export {
    getAllGames
}
