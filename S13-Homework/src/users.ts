// Load users.json into one user per role: Record<Role, User>

import { readFileSync } from 'node:fs';
import { ROLES } from './types';
import type { Role, User } from './types';

export class MissingRoleError extends Error {
  constructor(public readonly role: Role, fileName: string) {
    super(`${fileName} has no user with role "${role}". Add one, for example: { "name": "...", "email": "...", "role": "${role}" }`);
    this.name = 'MissingRoleError';
  }
}

// Type guard: if it returns true, TypeScript treats the value as a User
function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.name === 'string' &&
    typeof item.email === 'string' &&
    ROLES.some((role) => role === item.role)
  );
}

export function loadUsers(fileName: string): Record<Role, User> {
  const data: unknown = JSON.parse(readFileSync(fileName, 'utf-8'));

  if (!Array.isArray(data)) {
    throw new Error(`${fileName} must contain an array of users`);
  }

  // Keep only the items that really are users
  const users: User[] = data.filter(isUser);

  function findUser(role: Role): User {
    const user = users.find((u) => u.role === role);
    if (user === undefined) {
      throw new MissingRoleError(role, fileName);
    }
    return user;
  }

  // Record<Role, User> must have a key for EVERY role, TypeScript checks that
  return {
    Citizen: findUser('Citizen'),
    Clerk: findUser('Clerk'),
    Supervisor: findUser('Supervisor'),
  };
}
