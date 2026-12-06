// Test data builders: each call returns a NEW object with unique values.
// Pass overrides to change only the fields a test cares about.

import type { Attachment, Citizen, ServiceRequest } from './types';

// One counter for all builders, so every id, email and file name is unique
let counter = 0;

function nextNumber(): number {
  counter = counter + 1;
  return counter;
}

// Generic helper: works for ANY type T.
// Partial<T> means "some of the fields of T, all optional".
function build<T>(defaults: T, overrides: Partial<T>): T {
  return { ...defaults, ...overrides };
}

export function buildServiceRequest(overrides: Partial<ServiceRequest> = {}): ServiceRequest {
  const n = nextNumber();
  const defaults: ServiceRequest = {
    id: n,
    title: `Test request ${n}`,
    priority: 3,
    status: 'Submitted',
    hoursOpen: 0,
  };
  return build(defaults, overrides);
}

export function buildCitizen(overrides: Partial<Citizen> = {}): Citizen {
  const n = nextNumber();
  const defaults: Citizen = {
    id: n,
    name: `Citizen ${n}`,
    email: `citizen${n}@city.test`,
  };
  return build(defaults, overrides);
}

export function buildAttachment(overrides: Partial<Attachment> = {}): Attachment {
  const n = nextNumber();
  const defaults: Attachment = {
    id: n,
    requestId: 1,
    fileName: `photo-${n}.png`,
    sizeKb: 100,
  };
  return build(defaults, overrides);
}
