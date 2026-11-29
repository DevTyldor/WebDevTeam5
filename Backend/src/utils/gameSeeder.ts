import { AppDataSource } from "../data-source.js";
import { Game } from "../models/Game.js";

async function seedGames() {
  const gameRepository = AppDataSource.getRepository(Game);
  const count = await gameRepository.count();

  if (count > 0) {
    return;
  }

  const games = [
    new Game("Catan", "Kosmos", 1995, "Strategy", 3, 4, 90, ""),
    new Game("Ticket to Ride", "Days of Wonder", 2004, "Family", 2, 5, 60, ""),
    new Game("Carcassonne", "Hans im Glück", 2000, "Family", 2, 5, 45, ""),
    new Game("Pandemic", "Z-Man Games", 2008, "Cooperative", 2, 4, 45, ""),
    new Game("Codenames", "Czech Games Edition", 2015, "Party", 2, 8, 15, ""),
  ];

  await gameRepository.save(games);
  console.log("Seeded games");
}

export { seedGames };
