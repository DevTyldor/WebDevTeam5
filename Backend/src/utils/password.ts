import * as crypto from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(crypto.scrypt);

async function hashPassword(password: string) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derivedKeyRaw = await scryptAsync(password, salt, 64) as Buffer;
    const hashHex = derivedKeyRaw.toString("hex");

    return `${salt}:${hashHex}`;
}

async function comparePasswords(password: string, storedValue: string) {
    const [salt, originalHashHex] = storedValue.split(":");

    if (!salt || !originalHashHex) {
        return false;
    }

    const derivedKeyRaw = await scryptAsync(password, salt, 64) as Buffer;
    const originalHashBuffer = Buffer.from(originalHashHex, "hex");

    if (originalHashBuffer.length !== derivedKeyRaw.length) {
        return false;
    }

    return crypto.timingSafeEqual(originalHashBuffer, derivedKeyRaw);
}

export { hashPassword, comparePasswords };
