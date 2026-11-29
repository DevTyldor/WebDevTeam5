import "reflect-metadata";
import { DataSource } from "typeorm";



import { Session } from "./models/game_sessions/Session.js";
import { SessionGame } from "./models/game_sessions/SessionGame.js";
import { SessionSignup } from "./models/game_sessions/Signup.js";
import { Participant } from "./models/game_sessions/Participant.js";

import { CollectionRecord } from "./models/collections/CollectionRecord.js";
import { Shelf } from "./models/collections/Shelf.js";
import { ShelfGame } from "./models/collections/ShelfGame.js";

import { Game } from "./models/Game.js";
import { User } from "./models/User.js";

export const AppDataSource = new DataSource({
    type: "better-sqlite3",
    database: "database.sqlite",
    synchronize: true,
    logging: true,
    entities: [
        Session,
        SessionGame,
        SessionSignup,
        Participant,
        CollectionRecord,
        Shelf,
        ShelfGame,
        Game,
        User
    ] // add wishlist & lending entities.
});