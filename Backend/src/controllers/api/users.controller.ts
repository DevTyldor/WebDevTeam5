import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";

const userRepository = AppDataSource.getRepository(User);

async function getAllUsers(req: Request, res: Response) {
  const users = await userRepository.find({
    select: { id: true, name: true, email: true, role: true },
  });
  res.json(users);
}

async function getUserById(req: Request, res: Response) {
  const userId = Number(req.params.id);
  if (!userId || isNaN(userId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const isCommittee = req.user?.role === "committee";
  const isSelf = req.user?.id === userId;
  if (!isCommittee && !isSelf) {
    res.status(403).json({ message: "You can only view your own account" });
    return;
  }

  const user = await userRepository.findOne({
    select: { id: true, name: true, email: true, role: true },
    where: { id: userId },
  });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json(user);
}

async function updateUser(req: Request, res: Response) {
  const userId = Number(req.params.id);
  const name = req.body.name;
  const email = req.body.email;
  if (!userId || isNaN(userId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const isCommittee = req.user?.role === "committee";
  const isSelf = req.user?.id === userId;
  if (!isCommittee && !isSelf) {
    res.status(403).json({ message: "You can only update your own account" });
    return;
  }

  if (!name || !email) {
    res.status(400).json({ message: "Name and email are required" });
    return;
  }

  const user = await userRepository.findOneBy({ id: userId });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const emailOwner = await userRepository.findOneBy({ email: email });
  if (emailOwner && emailOwner.id !== userId) {
    res.status(409).json({ message: "Email is already taken" });
    return;
  }

  user.name = name;
  user.email = email;
  const savedUser = await userRepository.save(user);

  res.json({
    id: savedUser.id,
    name: savedUser.name,
    email: savedUser.email,
    role: savedUser.role,
  });
}

export {
    getAllUsers,
    getUserById,
    updateUser
}
