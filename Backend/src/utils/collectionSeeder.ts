import { AppDataSource } from "../data-source.js";
import { User } from "../models/User.js";
import { Game } from "../models/Game.js";
import { CollectionRecord } from "../models/collections/CollectionRecord.js";
import { Shelf } from "../models/collections/Shelf.js";
import { ShelfGame } from "../models/collections/ShelfGame.js";

async function seedCollections() {
  const recordRepository = AppDataSource.getRepository(CollectionRecord);
  const shelfRepository = AppDataSource.getRepository(Shelf);
  const shelfGameRepository = AppDataSource.getRepository(ShelfGame);
  const userRepository = AppDataSource.getRepository(User);
  const gameRepository = AppDataSource.getRepository(Game);

  const count = await recordRepository.count();
  if (count > 0) {
    return;
  }

  const member = await userRepository.findOneBy({ email: "member@test.com" });
  const catan = await gameRepository.findOneBy({ title: "Catan" });
  const ticketToRide = await gameRepository.findOneBy({ title: "Ticket to Ride" });
  const pandemic = await gameRepository.findOneBy({ title: "Pandemic" });
  const codenames = await gameRepository.findOneBy({ title: "Codenames" });

  if (!member || !catan || !ticketToRide || !pandemic || !codenames) {
    return;
  }

  const records = [
    new CollectionRecord(member, catan, "Played", 3, 4, "One road piece is missing"),
    new CollectionRecord(member, ticketToRide, "Played", 1, 5, ""),
    new CollectionRecord(member, pandemic, "In progress", 0, 0, "Legacy campaign with the Friday group"),
    new CollectionRecord(member, codenames, "Not played yet", 0, 0, ""),
  ];
  await recordRepository.save(records);

  const familyShelf = new Shelf(member, "Family games", "Games to play with the family", true);
  const partyShelf = new Shelf(member, "Party games", "Games for a big group", false);
  await shelfRepository.save([familyShelf, partyShelf]);

  const shelfGames = [
    new ShelfGame(familyShelf, catan),
    new ShelfGame(familyShelf, ticketToRide),
    new ShelfGame(partyShelf, codenames),
  ];
  await shelfGameRepository.save(shelfGames);

  console.log("Seeded collections");
}

export { seedCollections };
