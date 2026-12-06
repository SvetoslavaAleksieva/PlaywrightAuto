import { describe, expect, test } from 'vitest';
import { buildAttachment, buildCitizen, buildServiceRequest } from './builders';

describe('test data builders', () => {
  test('gives every built request a different id', () => {
    // Arrange + Act
    const first = buildServiceRequest();
    const second = buildServiceRequest();

    // Assert
    expect(first.id).not.toBe(second.id);
  });

  test('gives every built citizen a unique email', () => {
    // Arrange + Act
    const first = buildCitizen();
    const second = buildCitizen();

    // Assert
    expect(first.email).not.toBe(second.email);
  });

  test('uses the overrides and keeps the defaults for everything else', () => {
    // Arrange
    const overrides = { priority: 1, status: 'InReview' as const };

    // Act
    const request = buildServiceRequest(overrides);

    // Assert
    expect(request.priority).toBe(1);
    expect(request.status).toBe('InReview');
    expect(request.hoursOpen).toBe(0);
  });

  test('builds an attachment linked to the given request', () => {
    // Arrange
    const request = buildServiceRequest();

    // Act
    const attachment = buildAttachment({ requestId: request.id });

    // Assert
    expect(attachment.requestId).toBe(request.id);
    expect(attachment.fileName).toMatch(/^photo-\d+\.png$/);
  });
});
