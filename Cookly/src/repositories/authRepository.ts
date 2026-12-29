import type { User } from '@/types/domain';
import { mmkv } from '@/store/storage';

const USERS_KEY = 'cookly.auth.users.v1';

export function loadUsers(): User[] {
  const raw = mmkv.getString(USERS_KEY);
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(isStoredUser);
  } catch {
    return [];
  }
}

export function saveUsers(users: User[]): void {
  mmkv.set(USERS_KEY, JSON.stringify(users));
}

function isStoredUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false;
  const user = value as Record<string, unknown>;
  return typeof user.id === 'string' && typeof user.name === 'string' &&
    typeof user.email === 'string' && typeof user.passwordHash === 'string' &&
    typeof user.createdAt === 'string';
}
