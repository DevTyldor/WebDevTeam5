import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";
import { CollectionRecord } from "../../models/collections/CollectionRecord.js";
import { Shelf } from "../../models/collections/Shelf.js";
import { ShelfGame } from "../../models/collections/ShelfGame.js";
import {
  validateUpdateUser,
  type UpdateUserDto,
  type UserResponseDto,
  type CreateUserDto,
  validateCreateUser,
} from "../../dtos/user.dto.js";
import { hashPassword } from "../../utils/password.js";

const userRepository = AppDataSource.getRepository(User);
const recordRepository = AppDataSource.getRepository(CollectionRecord);
const shelfRepository = AppDataSource.getRepository(Shelf);
const shelfGameRepository = AppDataSource.getRepository(ShelfGame);

async function getAllUsers(req: Request, res: Response) {
  const users = await userRepository.find();

  const response: UserResponseDto[] = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }));

  res.json(response);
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

  const user = await userRepository.findOneBy({ id: userId });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const response: UserResponseDto = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  res.json(response);
}

async function registerUser(req: Request, res: Response) {
  const validation = validateCreateUser(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const dto: CreateUserDto = req.body;
  const name = dto.name.trim();
  const email = dto.email.trim();

  const existing = await userRepository.findOneBy({ email });
  if (existing) {
    res.status(409).json({ message: "Email is already taken" });
    return;
  }

  const user = userRepository.create({
    name,
    email,
    password_hash: await hashPassword(dto.password),
    role: "member",
  });

  const savedUser = await userRepository.save(user);

  const response: UserResponseDto = {
    id: savedUser.id,
    name: savedUser.name,
    email: savedUser.email,
    role: savedUser.role,
  };

  res.status(201).json(response);
}

async function updateUser(req: Request, res: Response) {
  const userId = Number(req.params.id);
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

  const validation = validateUpdateUser(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const dto: UpdateUserDto = req.body;

  const user = await userRepository.findOneBy({ id: userId });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const emailOwner = await userRepository.findOneBy({ email: dto.email });
  if (emailOwner && emailOwner.id !== userId) {
    res.status(409).json({ message: "Email is already taken" });
    return;
  }

  user.name = dto.name;
  user.email = dto.email;
  const savedUser = await userRepository.save(user);

  const response: UserResponseDto = {
    id: savedUser.id,
    name: savedUser.name,
    email: savedUser.email,
    role: savedUser.role,
  };

  res.json(response);
}

async function deleteUser(req: Request, res: Response) {
  const userId = Number(req.params.id);
  if (!userId || isNaN(userId)) {
    res.status(400).json({ message: "Bad Request" });
    return;
  }

  const isCommittee = req.user?.role === "committee";
  const isSelf = req.user?.id === userId;
  if (!isCommittee && !isSelf) {
    res.status(403).json({ message: "You can only delete your own account" });
    return;
  }

  const user = await userRepository.findOneBy({ id: userId });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const shelves = await shelfRepository.find({ where: { owner: { id: userId } } });
  for (const shelf of shelves) {
    await shelfGameRepository.delete({ shelf: { id: shelf.id } });
  }
  await shelfRepository.delete({ owner: { id: userId } });
  await recordRepository.delete({ owner: { id: userId } });
  await userRepository.delete({ id: userId });

  res.status(204).send();
}

export { getAllUsers, getUserById, updateUser, deleteUser, registerUser };
