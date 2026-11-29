import express from "express";
import { getAllShelves, getShelfById, getPublicShelf } from "../../controllers/api/shelves.controller.js";

const router = express.Router();

router.get("/", getAllShelves);
router.get("/:id", getShelfById);
router.get("/public/:id", getPublicShelf);

export default router;
