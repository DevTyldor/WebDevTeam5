import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";
import { hashPassword, comparePasswords } from "../../utils/password.js";
import jwt from "jsonwebtoken";

const userRepository = AppDataSource.getRepository(User);

async function loginUser(req: Request, res: Response) {
  const email = req.body.email;
  const plaintextPassword = req.body.password;

  if (!email || !plaintextPassword) {
    res.status(400).json({ message: "Email and password are required" });
    return;
  }

  const user = await userRepository.findOneBy({ email: email });
  if (!user) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  const passwordsMatch = await comparePasswords(plaintextPassword, user.password_hash);
  if (!passwordsMatch) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET as string,
    { expiresIn: "1h" },
  );

  res.json({
    token: token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}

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
    loginUser,
    createNewUser
}
