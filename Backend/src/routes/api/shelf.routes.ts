import express from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";
import { getAllShelves, getShelfById, getAllPublicShelves, getPublicShelf, addShelf, updateShelf, addGameToShelf, removeGameFromShelf, deleteShelf } from "../../controllers/api/shelves.controller.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", getAllShelves);
router.get("/public", getAllPublicShelves);
router.get("/:id", getShelfById);
router.get("/public/:id", getPublicShelf);
router.post("/", addShelf);
router.patch("/:id", updateShelf);
router.post("/:id/games", addGameToShelf);
router.delete("/:id/games/:gameId", removeGameFromShelf);
router.delete("/:id", deleteShelf);

export default router;
