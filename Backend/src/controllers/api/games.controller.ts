import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Game } from "../../models/Game.js";
import { validateCreateGame, type CreateGameDto } from "../../dtos/game.dto.js";

const gameRepository = AppDataSource.getRepository(Game);

async function getAllGames(req: Request, res: Response) {
  const games = await gameRepository.find();
  res.json(games);
}

async function addGame(req: Request, res: Response) {
  const validation = validateCreateGame(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const dto: CreateGameDto = req.body;
  let image = dto.image;
  if (!image) {
    image = "";
  }

  const existing = await gameRepository.findOneBy({
    title: dto.title,
    publisher: dto.publisher,
    releaseYear: dto.releaseYear,
    category: dto.category,
    minPlayers: dto.minPlayers,
    maxPlayers: dto.maxPlayers,
    playingTime: dto.playingTime,
  });
  if (existing) {
    res.status(409).json({ message: "This game is already in the catalogue" });
    return;
  }

  const newGame = new Game(
    dto.title,
    dto.publisher,
    dto.releaseYear,
    dto.category,
    dto.minPlayers,
    dto.maxPlayers,
    dto.playingTime,
    image
  );
  const savedGame = await gameRepository.save(newGame);
  console.log(`New game saved with id ${savedGame.id}`);
  res.status(201).json(savedGame);
}

export {
    getAllGames,
    addGame
}
