import express from "express";
import { getAllShelves, getShelfById, getPublicShelf, addShelf, addGameToShelf, deleteShelf } from "../../controllers/api/shelves.controller.js";

const router = express.Router();

router.get("/", getAllShelves);
router.get("/:id", getShelfById);
router.get("/public/:id", getPublicShelf);
router.post("/", addShelf);
router.post("/:id/games", addGameToShelf);
router.post("/:id/delete", deleteShelf);

export default router;
