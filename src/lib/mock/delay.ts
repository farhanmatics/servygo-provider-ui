/**
 * Mock-API helpers.
 *
 * Every simulated fetch routes through `mockDelay()` so loading states and
 * skeletons look realistic. `maybeFail()` lets individual screens exercise
 * error-state designs by setting `NEXT_PUBLIC_MOCK_FAILURE_RATE`.
 */

const FAILURE_RATE = Number(
  process.env.NEXT_PUBLIC_MOCK_FAILURE_RATE ?? "0"
);

export async function mockDelay<T>(value: T, ms = 350): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, ms));
  return value;
}

export function maybeFail(message = "Mock: simulated failure"): void {
  if (FAILURE_RATE > 0 && Math.random() < FAILURE_RATE) {
    throw new Error(message);
  }
}

/** A typed uid helper so mock data never collides. */
let _counter = 0;
export function uid(prefix: string): string {
  _counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${_counter}`;
}
