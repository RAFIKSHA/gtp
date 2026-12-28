"use client";

export interface SandboxRunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  durationMs: number;
}

let sharedWorker: Worker | null = null;
let hasInitialized = false;
let reqCounter = 0;

function getOrCreateWorker(): Worker {
  if (!sharedWorker) {
    sharedWorker = new Worker("/workers/pyodide-worker.js");
  }
  return sharedWorker;
}

function resetWorker(): void {
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
  }
  hasInitialized = false;
}

export function runPythonInSandbox(
  code: string,
  testCode?: string
): Promise<SandboxRunResult> {
  if (typeof window === "undefined") {
    return Promise.resolve({
      ok: false,
      stdout: "",
      stderr: "Python sandbox is only available in browser.",
      durationMs: 0,
    });
  }

  const worker = getOrCreateWorker();
  const id = ++reqCounter;
  const startedAt = performance.now();
  // First Pyodide + NumPy download can take up to 35s; subsequent executions are capped at 6s
  const timeoutMs = hasInitialized ? 6000 : 35000;

  return new Promise((resolve) => {
    let settled = false;

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      resetWorker();
      resolve({
        ok: false,
        stdout: "",
        stderr:
          "Execution timed out (limit exceeded). Check for infinite loops or network blocking CDN access.",
        durationMs: Math.round(performance.now() - startedAt),
      });
    }, timeoutMs);

    const handleMessage = (event: MessageEvent) => {
      const payload = event.data;
      if (!payload || payload.id !== id) return;
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);
      hasInitialized = true;
      resolve({
        ok: Boolean(payload.ok),
        stdout: String(payload.stdout || ""),
        stderr: String(payload.stderr || ""),
        durationMs: Math.round(performance.now() - startedAt),
      });
    };

    const handleError = (err: ErrorEvent) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);
      resetWorker();
      resolve({
        ok: false,
        stdout: "",
        stderr: err.message || "Python Worker crashed.",
        durationMs: Math.round(performance.now() - startedAt),
      });
    };

    worker.addEventListener("message", handleMessage);
    worker.addEventListener("error", handleError);
    worker.postMessage({ id, code, testCode });
  });
}
