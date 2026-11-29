import { AppDataSource } from "../data-source.js";
import { User } from "../models/User.js";
import { hashPassword } from "./password.js";

async function seedUsers() {
  const userRepository = AppDataSource.getRepository(User);
  const count = await userRepository.count();

  if (count > 0) {
    return;
  }

  const committeePassword = await hashPassword("test123");
  const memberPassword = await hashPassword("test123");
  const secondMemberPassword = await hashPassword("test123");

  const users = [
    new User("Committee", "committee@test.com", committeePassword, "committee"),
    new User("Member", "member@test.com", memberPassword, "member"),
    new User("Second Member", "member2@test.com", secondMemberPassword, "member"),
  ];

  await userRepository.save(users);
  console.log("Seeded users");
}

export { seedUsers };
