import express from "express";
import { authenticateToken, requireCommittee } from "../../middleware/auth.middleware.js";
import { getAllUsers, getUserById, updateUser, deleteUser, registerUser } from "../../controllers/api/users.controller.js";

const router = express.Router();

router.post("/register", registerUser);
router.use(authenticateToken);

router.get("/", requireCommittee, getAllUsers);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;
