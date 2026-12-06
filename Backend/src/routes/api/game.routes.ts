import express from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";
import { getAllGames } from "../../controllers/api/games.controller.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", getAllGames);

export default router;
