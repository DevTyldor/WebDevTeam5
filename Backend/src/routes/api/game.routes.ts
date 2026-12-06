import express from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";
import { getAllGames, addGame } from "../../controllers/api/games.controller.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", getAllGames);
router.post("/", addGame);

export default router;
