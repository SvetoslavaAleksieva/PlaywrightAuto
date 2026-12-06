import { describe, expect, test } from 'vitest';
import { loadUsers, MissingRoleError } from './users';

describe('loadUsers', () => {
  test('returns one user for every role', () => {
    // Arrange
    const fileName = 'data/users.json';

    // Act
    const users = loadUsers(fileName);

    // Assert
    expect(users.Citizen.email).toBe('citizen1@city.test');
    expect(users.Clerk.email).toBe('clerk1@city.test');
    expect(users.Supervisor.email).toBe('supervisor1@city.test');
  });

  test('fails with a clear message when a role is missing', () => {
    // Arrange
    const fileName = 'data/users-missing-supervisor.json';

    // Act
    const act = () => loadUsers(fileName);

    // Assert
    expect(act).toThrow(MissingRoleError);
    expect(act).toThrow('data/users-missing-supervisor.json has no user with role "Supervisor"');
  });
});
