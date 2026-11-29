import express from "express";
import { createNewUser } from "../../controllers/api/auth.controller.js";

const router = express.Router();

router.post("/register", createNewUser);

export default router;
