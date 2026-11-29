import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";
import { hashPassword } from "../../utils/password.js";

const userRepository = AppDataSource.getRepository(User);

async function createNewUser(req: Request, res: Response) {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;

  if (!name || !email || !password) {
    res.status(400).json({ message: "All fields are required" });
    return;
  }

  const existingUser = await userRepository.findOneBy({ email: email });
  if (existingUser) {
    res.status(400).json({ message: "User already exists" });
    return;
  }

  const hashedPassword = await hashPassword(password);

  const newUser = userRepository.create({
    name: name,
    email: email,
    password_hash: hashedPassword,
    role: "member",
  });
  const savedUser = await userRepository.save(newUser);
  console.log(`New user saved with id ${savedUser.id}`);

  res.status(201).json({
    id: savedUser.id,
    name: savedUser.name,
    email: savedUser.email,
    role: savedUser.role,
  });
}

export {
    createNewUser
}
