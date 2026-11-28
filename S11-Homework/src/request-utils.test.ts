import { describe, expect, test } from 'vitest';
import {
  calculateSlaHours,
  createSummary,
  formatRequestId,
  isAllowedCategory,
  isOverdue,
  isValidTitle,
} from './request-utils';

describe('formatRequestId', () => {
  // Data-driven test 1
  test.each([
    { id: 7, expected: 'REQ-0007' },
    { id: 42, expected: 'REQ-0042' },
    { id: 123, expected: 'REQ-0123' },
    { id: 1234, expected: 'REQ-1234' },
  ])('formats id $id as $expected', ({ id, expected }) => {
    // Arrange: id and expected come from the table above

    // Act
    const result = formatRequestId(id);

    // Assert
    expect(result).toBe(expected);
  });

  test('keeps all digits when the id is longer than four digits', () => {
    // Arrange
    const id = 12345;

    // Act
    const result = formatRequestId(id);

    // Assert
    expect(result).toBe('REQ-12345');
  });
});

describe('calculateSlaHours', () => {
  // Data-driven test 2
  test.each([
    { priority: 1, hours: 4 },
    { priority: 2, hours: 8 },
    { priority: 3, hours: 24 },
    { priority: 4, hours: 48 },
    { priority: 5, hours: 72 },
  ])('gives $hours hours for priority $priority', ({ priority, hours }) => {
    // Arrange: priority and hours come from the table above

    // Act
    const result = calculateSlaHours(priority);

    // Assert
    expect(result).toBe(hours);
  });

  test('falls back to 72 hours for an unknown priority', () => {
    // Arrange
    const unknownPriority = 9;

    // Act
    const result = calculateSlaHours(unknownPriority);

    // Assert
    expect(result).toBe(72);
  });
});

describe('isOverdue', () => {
  test('returns true when the request is open longer than its SLA', () => {
    // Arrange
    const hoursOpen = 10;
    const slaHours = 8;

    // Act
    const result = isOverdue(hoursOpen, slaHours);

    // Assert
    expect(result).toBe(true);
  });

  test('returns false when the request is open exactly as long as its SLA', () => {
    // Arrange
    const hoursOpen = 8;
    const slaHours = 8;

    // Act
    const result = isOverdue(hoursOpen, slaHours);

    // Assert
    expect(result).toBe(false);
  });

  test('returns false when the request is still within its SLA', () => {
    // Arrange
    const hoursOpen = 2;
    const slaHours = 8;

    // Act
    const result = isOverdue(hoursOpen, slaHours);

    // Assert
    expect(result).toBe(false);
  });
});

describe('isValidTitle', () => {
  // Data-driven test 3: the boundaries of the 5-100 rule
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
});

describe('isAllowedCategory', () => {
  test('accepts a category from the allowed list', () => {
    // Arrange
    const category = 'Feature';

    // Act
    const result = isAllowedCategory(category);

    // Assert
    expect(result).toBe(true);
  });

  test('rejects a category that is not in the allowed list', () => {
    // Arrange
    const category = 'Design';

    // Act
    const result = isAllowedCategory(category);

    // Assert
    expect(result).toBe(false);
  });

  test('rejects a category written in the wrong case', () => {
    // Arrange
    const category = 'bug';

    // Act
    const result = isAllowedCategory(category);

    // Assert
    expect(result).toBe(false);
  });
});

describe('createSummary', () => {
  test('builds one line with the formatted id, title, priority and status', () => {
    // Arrange
    const id = 7;
    const title = 'Login page is broken';
    const priority = 1;
    const status = 'In Review';

    // Act
    const result = createSummary(id, title, priority, status);

    // Assert
    expect(result).toBe('REQ-0007 | Login page is broken | priority 1 | In Review');
  });
});
