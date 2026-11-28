import { describe, expect, test } from 'vitest';
import type { ServiceRequest } from './types';
import { toRequest, validateAll, ValidationError } from './validation';

// A request that passes every rule. Each test copies it and breaks one field.
function validInput(): Record<string, unknown> {
  return {
    id: 101,
    title: 'Broken street light',
    category: 'Lighting',
    priority: 2,
    status: 'Submitted',
    hoursOpen: 30,
  };
}

// Runs the code and gives back the error it threw (or undefined)
function getError(act: () => unknown): unknown {
  try {
    act();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe('toRequest', () => {
  test('returns a ServiceRequest when every field is valid', () => {
    // Arrange
    const input = validInput();
    const expected: ServiceRequest = {
      id: 101,
      title: 'Broken street light',
      category: 'Lighting',
      priority: 2,
      status: 'Submitted',
      hoursOpen: 30,
    };

    // Act
    const result = toRequest(input);

    // Assert
    expect(result).toEqual(expected);
  });

  test('accepts zero hours open', () => {
    // Arrange
    const input = { ...validInput(), hoursOpen: 0 };

    // Act
    const result = toRequest(input);

    // Assert
    expect(result.hoursOpen).toBe(0);
  });

  // Error test 1
  test('throws a ValidationError when the value is null', () => {
    // Arrange
    const input = null;

    // Act
    const act = () => toRequest(input);

    // Assert
    expect(act).toThrow(ValidationError);
    expect(act).toThrow('must be an object');
  });

  // Error test 2
  test('throws a ValidationError when the priority is out of range', () => {
    // Arrange
    const input = { ...validInput(), priority: 9 };

    // Act
    const act = () => toRequest(input);

    // Assert
    expect(act).toThrow(ValidationError);
    expect(act).toThrow('must be a whole number from 1 to 5, got 9');
  });

  // Error test 3 (data-driven): every rule names the field that broke it
  test.each([
    { field: 'id', value: '202', problem: 'text instead of a number' },
    { field: 'id', value: 6.5, problem: 'not a whole number' },
    { field: 'title', value: 'Bin', problem: 'shorter than 5 characters' },
    { field: 'title', value: '      ', problem: 'only spaces' },
    { field: 'category', value: '', problem: 'empty' },
    { field: 'priority', value: 0, problem: 'below 1' },
    { field: 'priority', value: '1', problem: 'text instead of a number' },
    { field: 'status', value: 'Closed', problem: 'not an allowed status' },
    { field: 'status', value: 'submitted', problem: 'written in the wrong case' },
    { field: 'hoursOpen', value: -3, problem: 'negative' },
    { field: 'hoursOpen', value: undefined, problem: 'missing' },
  ])('rejects $field when it is $problem', ({ field, value }) => {
    // Arrange
    const input = { ...validInput(), [field]: value };

    // Act
    const error = getError(() => toRequest(input));

    // Assert
    expect(error).toBeInstanceOf(ValidationError);
    expect(error).toHaveProperty('field', field);
  });
});

describe('validateAll', () => {
  test('puts valid requests in valid and broken ones in invalid with their index', () => {
    // Arrange
    const raw = [validInput(), { ...validInput(), title: 'Bin' }, null];

    // Act
    const result = validateAll(raw);

    // Assert
    expect(result.valid).toHaveLength(1);
    expect(result.invalid).toEqual([
      { index: 1, field: 'title', message: 'must have at least 5 characters' },
      { index: 2, field: 'item', message: 'must be an object' },
    ]);
  });

  test('returns two empty lists for an empty array', () => {
    // Arrange
    const raw: unknown[] = [];

    // Act
    const result = validateAll(raw);

    // Assert
    expect(result.valid).toEqual([]);
    expect(result.invalid).toEqual([]);
  });

  test('does not change the input array', () => {
    // Arrange
    const raw = [validInput(), null];
    const copyBefore = structuredClone(raw);

    // Act
    validateAll(raw);

    // Assert
    expect(raw).toEqual(copyBefore);
  });
});
