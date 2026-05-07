export type MockScenario = "default" | "risk" | "blocked";

export type MockErrorTarget =
  | "overview"
  | "jobs"
  | "communication"
  | "workforce"
  | "compliance"
  | "engagement";

export type MockControls = {
  scenario: MockScenario;
  latencyMs: number;
  errorTarget?: MockErrorTarget;
};

type SearchParamsInput =
  | Record<string, string | string[] | undefined>
  | undefined;

function readFirstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function getMockControlsFromSearchParams(
  searchParams: SearchParamsInput,
): MockControls {
  const rawScenario = readFirstValue(searchParams?.scenario);
  const rawLatency = readFirstValue(searchParams?.latency);
  const rawError = readFirstValue(searchParams?.error);

  const scenario: MockScenario =
    rawScenario === "risk" || rawScenario === "blocked"
      ? rawScenario
      : "default";

  const latencyMs = rawLatency ? Number.parseInt(rawLatency, 10) : 10;

  const errorTarget: MockErrorTarget | undefined =
    rawError === "overview" ||
    rawError === "jobs" ||
    rawError === "communication" ||
    rawError === "workforce" ||
    rawError === "compliance" ||
    rawError === "engagement"
      ? rawError
      : undefined;

  return {
    scenario,
    latencyMs: Number.isFinite(latencyMs) && latencyMs >= 0 ? latencyMs : 10,
    errorTarget,
  };
}

export async function applyMockLatency(controls?: MockControls) {
  const latencyMs = controls?.latencyMs ?? 10;

  await new Promise((resolve) => {
    setTimeout(resolve, latencyMs);
  });
}

export function maybeThrowMockError(
  controls: MockControls | undefined,
  target: MockErrorTarget,
) {
  if (controls?.errorTarget === target) {
    throw new Error(`${target} mock service forced error`);
  }
}

export function hasActiveMockControls(controls: MockControls) {
  return (
    controls.scenario !== "default" ||
    controls.latencyMs !== 10 ||
    controls.errorTarget !== undefined
  );
}
