import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { CollectionRecord } from "../models/collections/CollectionRecord.js";
import { Shelf } from "../models/collections/Shelf.js";
import { ShelfGame } from "../models/collections/ShelfGame.js";
import { Game } from "../models/Game.js";
import { User } from "../models/User.js";

const recordRepository = AppDataSource.getRepository(CollectionRecord);
const shelfRepository = AppDataSource.getRepository(Shelf);
const shelfGameRepository = AppDataSource.getRepository(ShelfGame);
const gameRepository = AppDataSource.getRepository(Game);
const userRepository = AppDataSource.getRepository(User);

const myEmail = "member@test.com";

async function countInProgress() {
  const inProgress = await recordRepository.find({
    where: { owner: { email: myEmail }, status: "In progress" },
  });
  return inProgress.length;
}

async function findRecord(id: number) {
  const record = await recordRepository.findOne({
    where: { id: id, owner: { email: myEmail } },
    relations: { game: true },
  });
  return record;
}

async function renderCollection(res: Response, message: string) {
  const records = await recordRepository.find({
    where: { owner: { email: myEmail } },
    relations: { game: true },
  });
  res.render("collections/collection", {
    records: records,
    message: message,
  });
}

async function renderShelves(res: Response, message: string) {
  const shelves = await shelfRepository.find({
    where: { owner: { email: myEmail } },
    relations: { shelfGames: { game: true } },
  });
  const records = await recordRepository.find({
    where: { owner: { email: myEmail } },
    relations: { game: true },
  });
  res.render("collections/shelves", {
    shelves: shelves,
    records: records,
    message: message,
  });
}

async function renderRecord(res: Response, record: CollectionRecord | null, message: string) {
  res.render("collections/record", {
    record: record,
    message: message,
  });
}

async function showCollection(req: Request, res: Response) {
  await renderCollection(res, "");
}

async function showAddGamePage(req: Request, res: Response) {
  const games = await gameRepository.find();
  res.render("collections/add-game", { games: games });
}

async function handleAddGame(req: Request, res: Response) {
  const gameId = Number(req.body.gameId);
  const status = req.body.status;
  const note = req.body.note;
  const games = await gameRepository.find();

  const game = await gameRepository.findOneBy({ id: gameId });
  if (!game) {
    res.render("collections/add-game", { games: games, message: "Game not found" });
    return;
  }

  const existing = await recordRepository.findOneBy({ owner: { email: myEmail }, game: { id: gameId } });
  if (existing) {
    res.render("collections/add-game", { games: games, message: "This game is already in your collection" });
    return;
  }

  const inProgress = await countInProgress();
  if (status === "In progress" && inProgress >= 3) {
    res.render("collections/add-game", { games: games, message: "You already have 3 games in progress" });
    return;
  }

  const owner = await userRepository.findOneBy({ email: myEmail });
  if (!owner) {
    res.render("collections/add-game", { games: games, message: "User not found" });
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

  res.render("collections/add-game", { games: games, message: "Game added" });
}

async function showRecord(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const record = await findRecord(paramId);
  await renderRecord(res, record, "");
}

async function handlePlay(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const record = await findRecord(paramId);
  if (!record) {
    await renderRecord(res, null, "");
    return;
  }

  record.plays = record.plays + 1;
  if (record.plays === 1) {
    record.status = "Played";
  }
  await recordRepository.save(record);

  await renderRecord(res, record, "Play added");
}

async function handleRating(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const rating = Number(req.body.rating);
  const record = await findRecord(paramId);
  if (!record) {
    await renderRecord(res, null, "");
    return;
  }

  if (record.status !== "Played") {
    await renderRecord(res, record, "You can only rate a played game");
    return;
  }

  if (rating < 1 || rating > 5) {
    await renderRecord(res, record, "Rating must be between 1 and 5");
    return;
  }

  record.rating = rating;
  await recordRepository.save(record);

  await renderRecord(res, record, "Rating saved");
}

async function handleStatus(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const status = req.body.status;
  const record = await findRecord(paramId);
  if (!record) {
    await renderRecord(res, null, "");
    return;
  }

  const inProgress = await countInProgress();
  const alreadyInProgress = record.status === "In progress";
  if (status === "In progress" && !alreadyInProgress && inProgress >= 3) {
    await renderRecord(res, record, "You already have 3 games in progress");
    return;
  }

  record.status = status;
  await recordRepository.save(record);

  await renderRecord(res, record, "Status changed");
}

async function deleteRecord(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const record = await findRecord(paramId);
  if (!record || !record.game) {
    await renderCollection(res, "Game not found");
    return;
  }

  const shelves = await shelfRepository.find({ where: { owner: { email: myEmail } } });
  for (const shelf of shelves) {
    await shelfGameRepository.delete({ shelf: { id: shelf.id }, game: { id: record.game.id } });
  }
  await recordRepository.delete({ id: paramId });

  await renderCollection(res, "Game removed from collection");
}

async function showShelves(req: Request, res: Response) {
  await renderShelves(res, "");
}

async function handleAddToShelf(req: Request, res: Response) {
  const shelfId = Number(req.body.shelfId);
  const gameId = Number(req.body.gameId);

  const shelf = await shelfRepository.findOneBy({ id: shelfId, owner: { email: myEmail } });
  if (!shelf) {
    await renderShelves(res, "Shelf not found");
    return;
  }

  const game = await gameRepository.findOneBy({ id: gameId });
  if (!game) {
    await renderShelves(res, "Game not found");
    return;
  }

  const existing = await shelfGameRepository.findOneBy({ shelf: { id: shelfId }, game: { id: gameId } });
  if (existing) {
    await renderShelves(res, "Game is already on this shelf");
    return;
  }

  const newShelfGame = shelfGameRepository.create({
    shelf: shelf,
    game: game,
  });
  await shelfGameRepository.save(newShelfGame);

  await renderShelves(res, "Game added to shelf");
}

function showAddShelfPage(req: Request, res: Response) {
  res.render("collections/add-shelf");
}

async function handleAddShelf(req: Request, res: Response) {
  const name = req.body.name;
  const description = req.body.description;
  const isPublic = req.body.isPublic === "on";

  const owner = await userRepository.findOneBy({ email: myEmail });
  if (!owner) {
    res.render("collections/add-shelf", { message: "User not found" });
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

  res.render("collections/add-shelf", { message: "Shelf added" });
}

async function showShelf(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const shelf = await shelfRepository.findOneBy({ id: paramId, owner: { email: myEmail } });
  const shelfGames = await shelfGameRepository.find({
    where: { shelf: { id: paramId } },
    relations: { game: true },
  });

  res.render("collections/shelf", {
    shelf: shelf,
    shelfGames: shelfGames,
  });
}

async function showPublicShelf(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const shelf = await shelfRepository.findOne({
    where: { id: paramId, isPublic: true },
    relations: { owner: true },
  });
  const shelfGames = await shelfGameRepository.find({
    where: { shelf: { id: paramId } },
    relations: { game: true },
  });

  res.render("collections/public-shelf", {
    shelf: shelf,
    shelfGames: shelfGames,
  });
}

async function deleteShelf(req: Request, res: Response) {
  const paramId = Number(req.params.id);
  const shelf = await shelfRepository.findOneBy({ id: paramId, owner: { email: myEmail } });
  if (!shelf) {
    await renderShelves(res, "Shelf not found");
    return;
  }

  await shelfGameRepository.delete({ shelf: { id: paramId } });
  await shelfRepository.delete({ id: paramId });

  await renderShelves(res, "Shelf deleted");
}

export {
    showCollection,
    showAddGamePage,
    handleAddGame,
    showRecord,
    handlePlay,
    handleRating,
    handleStatus,
    deleteRecord,
    showShelves,
    handleAddToShelf,
    showAddShelfPage,
    handleAddShelf,
    showShelf,
    showPublicShelf,
    deleteShelf
}
