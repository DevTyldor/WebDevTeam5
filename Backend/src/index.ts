import "dotenv/config";
import "reflect-metadata";
import express from "express";
import cors from "cors";
import type { Request, Response, NextFunction } from "express";
import sessionApiRouter from "../src/routes/api/session.routes.js";

import collectionApiRouter from "./routes/api/collection.routes.js";
import shelfApiRouter from "./routes/api/shelf.routes.js";
import authApiRouter from "./routes/api/auth.routes.js";
import userApiRouter from "./routes/api/user.routes.js";
import gameApiRouter from "./routes/api/game.routes.js";

import { AppDataSource } from "./data-source.js";

import { seedGameSessions } from "./utils/sessionSeeder.js";
import { seedGames } from "./utils/gameSeeder.js";
import { seedUsers } from "./utils/userSeeder.js";
import { seedCollections } from "./utils/collectionSeeder.js";
const app = express();
const PORT = 3000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set in .env file"); // zou eigenlijk niet moeten gebeuren maar je weet nooit
  process.exit(1);
}

AppDataSource.initialize()
  .then(async () => {
    console.log("Database connected");
    await seedGameSessions();
    await seedGames();
    await seedUsers();
    await seedCollections();

    app.use(cors());
    app.use(express.json());

    app.use((req: Request, res: Response, next: NextFunction) => {
      console.log(`Request: ${req.method} ${req.url}`);
      next(); // without this, the request would stop here
    });

    //app.use("/sessions", sessionRouter); DEPRECATED, use /api/sessions 
    
    app.use("/api/sessions", sessionApiRouter);
    app.use("/api/collections", collectionApiRouter);
    app.use("/api/shelves", shelfApiRouter);
    app.use("/api/auth", authApiRouter);
    app.use("/api/users", userApiRouter);
    app.use("/api/games", gameApiRouter);

    app.get("/", (req: Request, res: Response) => {
      res.send("Hello! Welcome to my Express + TypeScript server");
    });

    app.use((req: Request, res: Response) => {
      res.status(404).send("<h1>404 - Page Not Found</h1>");
    });

    app.use((error: any, req: Request, res: Response, next: NextFunction) => {
      console.error("Error:", error);
      const status = error.status || 500;
      let message = "Internal server error";
      if (status !== 500) {
        message = error.message;
      }
      res.status(status).json({ message: message });
    });

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
  });
