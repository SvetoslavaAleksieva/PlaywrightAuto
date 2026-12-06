import { describe, expect, test } from 'vitest';
import { buildCitizen, buildServiceRequest } from './builders';
import { Repository } from './repository';
import type { Citizen, ServiceRequest } from './types';

describe('Repository: save', () => {
  test('saves an item so it can be found by its id', () => {
    // Arrange
    const repo = new Repository<ServiceRequest>();
    const request = buildServiceRequest();

    // Act
    repo.save(request);

    // Assert
    expect(repo.get(request.id)).toEqual(request);
  });

  test('replaces the item when one with the same id is saved again', () => {
    // Arrange
    const repo = new Repository<ServiceRequest>();
    const request = buildServiceRequest({ title: 'Old title' });
    repo.save(request);

    // Act
    repo.save({ ...request, title: 'New title' });

    // Assert
    expect(repo.get(request.id)?.title).toBe('New title');
    expect(repo.getAll()).toHaveLength(1);
  });

  test('keeps its own copy, so changing the original object does not change the saved one', () => {
    // Arrange
    const repo = new Repository<ServiceRequest>();
    const request = buildServiceRequest({ title: 'Original' });
    repo.save(request);

    // Act
    request.title = 'Changed outside';

    // Assert
    expect(repo.get(request.id)?.title).toBe('Original');
  });
});

describe('Repository: get', () => {
  test('returns undefined for an id that was never saved', () => {
    // Arrange
    const repo = new Repository<ServiceRequest>();

    // Act
    const result = repo.get(999);

    // Assert
    expect(result).toBeUndefined();
  });

  test('works with any type that has an id, for example Citizen', () => {
    // Arrange
    const repo = new Repository<Citizen>();
    const citizen = buildCitizen({ name: 'Peter Parker' });
    repo.save(citizen);

    // Act
    const result = repo.get(citizen.id);

    // Assert
    expect(result?.name).toBe('Peter Parker');
  });
});

describe('Repository: update', () => {
  test('changes only the given fields and keeps the rest', () => {
    // Arrange
    const repo = new Repository<ServiceRequest>();
    const request = buildServiceRequest({ status: 'Submitted', priority: 2 });
    repo.save(request);

    // Act
    const updated = repo.update(request.id, { status: 'InReview', assignee: 'clerk1@city.test' });

    // Assert
    expect(updated).toEqual({ ...request, status: 'InReview', assignee: 'clerk1@city.test' });
    expect(repo.get(request.id)).toEqual(updated);
  });

  test('throws when there is no item with that id', () => {
    // Arrange
    const repo = new Repository<ServiceRequest>();

    // Act
    const act = () => repo.update(999, { status: 'Resolved' });

    // Assert
    expect(act).toThrow('Cannot update: no item with id 999');
  });
});

describe('Repository: delete', () => {
  test('removes the item and returns true', () => {
    // Arrange
    const repo = new Repository<ServiceRequest>();
    const request = buildServiceRequest();
    repo.save(request);

    // Act
    const result = repo.delete(request.id);

    // Assert
    expect(result).toBe(true);
    expect(repo.get(request.id)).toBeUndefined();
  });

  test('returns false when there is nothing to delete', () => {
    // Arrange
    const repo = new Repository<ServiceRequest>();

    // Act
    const result = repo.delete(999);

    // Assert
    expect(result).toBe(false);
  });
});
