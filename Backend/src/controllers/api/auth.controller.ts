import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";
import { hashPassword, comparePasswords } from "../../utils/password.js";
import jwt from "jsonwebtoken";
import { validateCreateUser, validateLoginUser, type CreateUserDto, type LoginUserDto, type UserResponseDto } from "../../dtos/user.dto.js";

const userRepository = AppDataSource.getRepository(User);

async function loginUser(req: Request, res: Response) {
  const validation = validateLoginUser(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const dto: LoginUserDto = req.body;
  const email = dto.email;
  const plaintextPassword = dto.password;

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

  const response: UserResponseDto = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  res.json({
    token: token,
    user: response,
  });
}

async function createNewUser(req: Request, res: Response) {
  const validation = validateCreateUser(req.body);
  if (!validation.isValid) {
    res.status(400).json({ errors: validation.errors });
    return;
  }

  const dto: CreateUserDto = req.body;

  const existingUser = await userRepository.findOneBy({ email: dto.email });
  if (existingUser) {
    res.status(400).json({ message: "User already exists" });
    return;
  }

  const hashedPassword = await hashPassword(dto.password);

  const newUser = userRepository.create({
    name: dto.name,
    email: dto.email,
    password_hash: hashedPassword,
    role: "member",
  });
  const savedUser = await userRepository.save(newUser);
  console.log(`New user saved with id ${savedUser.id}`);

  const response: UserResponseDto = {
    id: savedUser.id,
    name: savedUser.name,
    email: savedUser.email,
    role: savedUser.role,
  };

  res.status(201).json(response);
}

export {
    loginUser,
    createNewUser
}
