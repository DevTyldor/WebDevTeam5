import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";
import { comparePasswords } from "../../utils/password.js";
import jwt from "jsonwebtoken";
import { validateLoginUser, type LoginUserDto, type UserResponseDto } from "../../dtos/user.dto.js";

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

export {
    loginUser
}
