import { describe, expect, test } from 'vitest';
import { InvalidTransitionError, transition } from './lifecycle';
import type { RequestAction, RequestState } from './lifecycle';


const submitted: RequestState = { id: 1, title: 'Broken street light', status: 'Submitted' };
const inReview: RequestState = { id: 1, title: 'Broken street light', status: 'InReview', assignee: 'clerk1@city.test' };
const waitingForInfo: RequestState = {
  id: 1, title: 'Broken street light', status: 'WaitingForInfo',
  question: 'Which street?', assignee: 'clerk1@city.test',
};
const resolved: RequestState = { id: 1, title: 'Broken street light', status: 'Resolved', resolution: 'Lamp replaced' };
const rejected: RequestState = { id: 1, title: 'Broken street light', status: 'Rejected', reason: 'Duplicate request' };

describe('transition: valid moves', () => {
  test('moves a submitted request to in review with an assignee', () => {
    // Arrange
    const action: RequestAction = { type: 'startReview', assignee: 'clerk1@city.test' };

    // Act
    const result = transition(submitted, action);

    // Assert
    expect(result).toEqual({ id: 1, title: 'Broken street light', status: 'InReview', assignee: 'clerk1@city.test' });
  });

  test('rejects a submitted request with a reason', () => {
    // Arrange
    const action: RequestAction = { type: 'reject', reason: 'Not our department' };

    // Act
    const result = transition(submitted, action);

    // Assert
    expect(result).toEqual({ id: 1, title: 'Broken street light', status: 'Rejected', reason: 'Not our department' });
  });

  test('moves a request in review to waiting for info with a question', () => {
    // Arrange
    const action: RequestAction = { type: 'askForInfo', question: 'Which street?' };

    // Act
    const result = transition(inReview, action);

    // Assert
    expect(result).toEqual({
      id: 1, title: 'Broken street light', status: 'WaitingForInfo',
      question: 'Which street?', assignee: 'clerk1@city.test',
    });
  });

  test('resolves a request in review with a resolution', () => {
    // Arrange
    const action: RequestAction = { type: 'resolve', resolution: 'Lamp replaced' };

    // Act
    const result = transition(inReview, action);

    // Assert
    expect(result).toEqual({ id: 1, title: 'Broken street light', status: 'Resolved', resolution: 'Lamp replaced' });
  });

  test('rejects a request in review with a reason', () => {
    // Arrange
    const action: RequestAction = { type: 'reject', reason: 'Duplicate request' };

    // Act
    const result = transition(inReview, action);

    // Assert
    expect(result).toEqual({ id: 1, title: 'Broken street light', status: 'Rejected', reason: 'Duplicate request' });
  });

  test('moves a request waiting for info back to in review with the same assignee', () => {
    // Arrange
    const action: RequestAction = { type: 'provideInfo' };

    // Act
    const result = transition(waitingForInfo, action);

    // Assert
    expect(result).toEqual({ id: 1, title: 'Broken street light', status: 'InReview', assignee: 'clerk1@city.test' });
  });

  test('does not change the original state object', () => {
    // Arrange
    const before = { ...submitted };
    const action: RequestAction = { type: 'startReview', assignee: 'clerk1@city.test' };

    // Act
    transition(submitted, action);

    // Assert
    expect(submitted).toEqual(before);
  });

  test('takes a request through the whole life cycle to resolved', () => {
    // Arrange
    const steps: RequestAction[] = [
      { type: 'startReview', assignee: 'clerk1@city.test' },
      { type: 'askForInfo', question: 'Which street?' },
      { type: 'provideInfo' },
      { type: 'resolve', resolution: 'Lamp replaced' },
    ];

    // Act
    let state: RequestState = submitted;
    for (const action of steps) {
      state = transition(state, action);
    }

    // Assert
    expect(state.status).toBe('Resolved');
  });
});

describe('transition: invalid moves', () => {
  // Data-driven: each row is a move that must throw
  test.each([
    { name: 'resolve a submitted request', state: submitted, action: { type: 'resolve', resolution: 'Done' } },
    { name: 'ask for info on a submitted request', state: submitted, action: { type: 'askForInfo', question: 'Where?' } },
    { name: 'start review on a request already in review', state: inReview, action: { type: 'startReview', assignee: 'clerk2@city.test' } },
    { name: 'resolve a request waiting for info', state: waitingForInfo, action: { type: 'resolve', resolution: 'Done' } },
    { name: 'reopen a resolved request', state: resolved, action: { type: 'startReview', assignee: 'clerk1@city.test' } },
    { name: 'resolve a rejected request', state: rejected, action: { type: 'resolve', resolution: 'Done' } },
  ] satisfies { name: string; state: RequestState; action: RequestAction }[])(
    'throws when you try to $name',
    ({ state, action }) => {
      // Arrange: state and action come from the table above

      // Act
      const act = () => transition(state, action);

      // Assert
      expect(act).toThrow(InvalidTransitionError);
    },
  );

  test('explains which move was not allowed in the error message', () => {
    // Arrange
    const action: RequestAction = { type: 'resolve', resolution: 'Done' };

    // Act
    const act = () => transition(submitted, action);

    // Assert
    expect(act).toThrow('Cannot resolve a request that is Submitted');
  });
});
