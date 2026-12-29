import QuickCrypto, { Buffer } from 'react-native-quick-crypto';

const ITERATIONS = 210_000;
const KEY_LENGTH = 32;
const SALT_BYTES = 16;

export function hashPassword(password: string): string {
  const salt = QuickCrypto.randomBytes(SALT_BYTES).toString('hex');
  const derivedKey = QuickCrypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, 'sha256').toString('hex');
  return `pbkdf2-sha256$${ITERATIONS}$${salt}$${derivedKey}`;
}

export function verifyPassword(password: string, encodedHash: string): boolean {
  const [algorithm, iterationText, salt, expectedHash] = encodedHash.split('$');
  if (algorithm !== 'pbkdf2-sha256' || !iterationText || !salt || !expectedHash) return false;
  const iterations = Number(iterationText);
  if (!Number.isSafeInteger(iterations) || iterations < 1) return false;
  const actualHash = QuickCrypto.pbkdf2Sync(password, salt, iterations, KEY_LENGTH, 'sha256').toString('hex');
  const actual = Buffer.from(actualHash, 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && QuickCrypto.timingSafeEqual(actual, expected);
}

