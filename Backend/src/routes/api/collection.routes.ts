import express from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";
import { getAllRecords, getRecordById, addRecord, addPlay, updateRecord, deleteRecord } from "../../controllers/api/collections.controller.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", getAllRecords);
router.get("/:id", getRecordById);
router.post("/", addRecord);
router.post("/:id/plays", addPlay);
router.patch("/:id", updateRecord);
router.delete("/:id", deleteRecord);

export default router;
