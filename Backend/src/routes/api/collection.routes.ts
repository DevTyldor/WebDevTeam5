import express from "express";
import { getAllRecords, getRecordById, addRecord, addPlay, updateStatus, updateRating, deleteRecord } from "../../controllers/api/collections.controller.js";

const router = express.Router();

router.get("/", getAllRecords);
router.get("/:id", getRecordById);
router.post("/", addRecord);
router.post("/:id/plays", addPlay);
router.put("/:id/status", updateStatus);
router.put("/:id/rating", updateRating);
router.post("/:id/delete", deleteRecord);

export default router;
