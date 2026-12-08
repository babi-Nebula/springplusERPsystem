import { pbkdf2 as pbkdf2Callback, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const pbkdf2 = promisify(pbkdf2Callback);
const iterations = 310_000;
const keyLength = 32;

export async function hashPassword(password: string): Promise<string> {
  if (!password) throw new Error("Password cannot be empty");
  const salt = randomBytes(16);
  const hash = await pbkdf2(password, salt, iterations, keyLength, "sha256");
  return `pbkdf2$${iterations}$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, iterationText, saltHex, hashHex, ...extra] = storedHash.split("$");
  const rounds = Number(iterationText);
  if (
    algorithm !== "pbkdf2" ||
    extra.length > 0 ||
    !Number.isSafeInteger(rounds) ||
    rounds < 100_000 ||
    rounds > 1_000_000 ||
    !/^[\da-f]{32}$/i.test(saltHex ?? "") ||
    !/^[\da-f]{64}$/i.test(hashHex ?? "")
  ) {
    return false;
  }

  const expected = Buffer.from(hashHex, "hex");
  const actual = await pbkdf2(password, Buffer.from(saltHex, "hex"), rounds, keyLength, "sha256");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
