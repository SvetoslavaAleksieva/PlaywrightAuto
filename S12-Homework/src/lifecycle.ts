// Model the request lifecycle as types: a discriminated union of states
// (Submitted, InReview with assignee, WaitingForInfo with question, Resolved with resolution, Rejected with reason)


export interface RequestBase {
  id: number;
  title: string;
}

export interface Submitted extends RequestBase {
  status: 'Submitted';
}

export interface InReview extends RequestBase {
  status: 'InReview';
  assignee: string;
}

export interface WaitingForInfo extends RequestBase {
  status: 'WaitingForInfo';
  question: string;
  assignee: string; 
}

export interface Resolved extends RequestBase {
  status: 'Resolved';
  resolution: string;
}

export interface Rejected extends RequestBase {
  status: 'Rejected';
  reason: string;
}

// An interface can't be a union, so the union itself is a type
export type RequestState = Submitted | InReview | WaitingForInfo | Resolved | Rejected;



export interface StartReview {
  type: 'startReview';
  assignee: string;
}

export interface AskForInfo {
  type: 'askForInfo';
  question: string;
}

export interface ProvideInfo {
  type: 'provideInfo';
}

export interface Resolve {
  type: 'resolve';
  resolution: string;
}

export interface Reject {
  type: 'reject';
  reason: string;
}

export type RequestAction = StartReview | AskForInfo | ProvideInfo | Resolve | Reject;

// ===== Error =====

export class InvalidTransitionError extends Error {
  constructor(
    public readonly from: RequestState['status'],
    public readonly action: RequestAction['type'],
  ) {
    super(`Cannot ${action} a request that is ${from}`);
    this.name = 'InvalidTransitionError';
  }
}

// ===== Transition =====

// Allowed moves:
//   Submitted      --startReview--> InReview
//   Submitted      --reject-------> Rejected
//   InReview       --askForInfo---> WaitingForInfo
//   InReview       --resolve------> Resolved
//   InReview       --reject-------> Rejected
//   WaitingForInfo --provideInfo--> InReview
// Resolved and Rejected are final: nothing can happen after them.

// Returns a NEW state object. The old state is never changed.
export function transition(state: RequestState, action: RequestAction): RequestState {
  const base: RequestBase = { id: state.id, title: state.title };

  switch (state.status) {
    case 'Submitted':
      if (action.type === 'startReview') {
        return { ...base, status: 'InReview', assignee: action.assignee };
      }
      if (action.type === 'reject') {
        return { ...base, status: 'Rejected', reason: action.reason };
      }
      break;

    case 'InReview':
      if (action.type === 'askForInfo') {
        return { ...base, status: 'WaitingForInfo', question: action.question, assignee: state.assignee };
      }
      if (action.type === 'resolve') {
        return { ...base, status: 'Resolved', resolution: action.resolution };
      }
      if (action.type === 'reject') {
        return { ...base, status: 'Rejected', reason: action.reason };
      }
      break;

    case 'WaitingForInfo':
      if (action.type === 'provideInfo') {
        return { ...base, status: 'InReview', assignee: state.assignee };
      }
      break;

    case 'Resolved':
    case 'Rejected':
      // Final states: no action is allowed
      break;
  }

  throw new InvalidTransitionError(state.status, action.type);
}
