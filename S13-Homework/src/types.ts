// All the types used in this homework

export type RequestStatus = 'Submitted' | 'InReview' | 'Resolved';

export interface ServiceRequest {
  id: number;
  title: string;
  priority: number; // 1 (most urgent) to 5 (least urgent)
  status: RequestStatus;
  hoursOpen: number;
  assignee?: string; // optional: nobody is assigned yet
}

export interface Citizen {
  id: number;
  name: string;
  email: string;
}

export interface Attachment {
  id: number;
  requestId: number;
  fileName: string;
  sizeKb: number;
}

// `as const` keeps the exact texts, so we can build the Role type from this list.
// typeof ROLES[number] means "any one item of the ROLES list".
export const ROLES = ['Citizen', 'Clerk', 'Supervisor'] as const;
export type Role = typeof ROLES[number]; // 'Citizen' | 'Clerk' | 'Supervisor'

export interface User {
  name: string;
  email: string;
  role: Role;
}
