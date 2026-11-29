import express from "express";
import { getAllRecords, getRecordById, addRecord, addPlay } from "../../controllers/api/collections.controller.js";

const router = express.Router();

router.get("/", getAllRecords);
router.get("/:id", getRecordById);
router.post("/", addRecord);
router.post("/:id/plays", addPlay);

export default router;
