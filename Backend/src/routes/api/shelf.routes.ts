import express from "express";
import { getAllShelves, getShelfById, getPublicShelf, addShelf } from "../../controllers/api/shelves.controller.js";

const router = express.Router();

router.get("/", getAllShelves);
router.get("/:id", getShelfById);
router.get("/public/:id", getPublicShelf);
router.post("/", addShelf);

export default router;
