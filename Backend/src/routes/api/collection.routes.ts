import express from "express";
import { getAllRecords, getRecordById } from "../../controllers/api/collections.controller.js";

const router = express.Router();

router.get("/", getAllRecords);
router.get("/:id", getRecordById);

export default router;
