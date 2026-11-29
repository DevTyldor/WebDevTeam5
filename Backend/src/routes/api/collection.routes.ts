import express from "express";
import { getAllRecords, getRecordById, addRecord } from "../../controllers/api/collections.controller.js";

const router = express.Router();

router.get("/", getAllRecords);
router.get("/:id", getRecordById);
router.post("/", addRecord);

export default router;
