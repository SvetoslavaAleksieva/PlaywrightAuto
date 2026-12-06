import { describe, test, expect } from 'vitest';
import { isValidTitle } from './task6-validation';

// TASK 6 · Write at least 4 tests for isValidTitle.
// Requirements:
//   - give every test a name that reads like a sentence
//   - follow Arrange · Act · Assert
//   - test the boundaries: 4 characters (invalid), 5 (valid), 100 (valid), 101 (invalid)
//   - one test for a title with spaces around it, e.g. '  abc  ' (only 3 real characters)
//   - bonus: use test.each for the boundary cases
//
// Hint: 'a'.repeat(100) creates a string of 100 characters.
//
// The example below is done for you. Replace test.todo lines with real tests.

describe('isValidTitle', () => {
  test('returns true for a normal title', () => {
    // Arrange
    const title = 'Broken street light';

    // Act
    const result = isValidTitle(title);

    // Assert
    expect(result).toBe(true);
  });

  test.each([
    { length: 4, expected: false },
    { length: 5, expected: true },
    { length: 100, expected: true },
    { length: 101, expected: false },
  ])('returns $expected for a title with $length characters', ({ length, expected }) => {
    // Arrange
    const title = 'a'.repeat(length);

    // Act
    const result = isValidTitle(title);

    // Assert
    expect(result).toBe(expected);
  });

  test('ignores spaces around the title', () => {
    // Arrange
    const title = '  abc  '; // 7 characters, but only 3 real ones

    // Act
    const result = isValidTitle(title);

    // Assert
    expect(result).toBe(false);
  });
});
