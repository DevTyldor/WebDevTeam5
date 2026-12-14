import express from "express";
import {
  getAllSessions,
  getSession,
  addSession,
  editSession,
  cancelSession,
  deleteSession,
  addSignup,
  cancelSignup
} from "../../controllers/api/sessions.controller.js";

import { authenticateToken, requireCommittee } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getAllSessions);
router.get("/:id", getSession);

router.use(authenticateToken);
router.post("/new", addSession);
router.post("/:id/signup", addSignup);
router.post("/:id/cancel-signup", cancelSignup);
router.post("/:id/edit", editSession);
router.post("/:id/cancel", cancelSession);
router.post("/:id/delete", requireCommittee, deleteSession);

export default router;
