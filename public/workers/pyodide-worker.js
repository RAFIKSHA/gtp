/* eslint-disable no-restricted-globals */
// Isolated browser-side WebAssembly Python + NumPy execution sandbox.
// Runs inside a dedicated Web Worker so infinite loops can be terminated safely by timeout.

const PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

let pyodideReadyPromise = null;

async function ensurePyodide() {
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = (async () => {
      importScripts(`${PYODIDE_BASE}pyodide.js`);
      const pyodide = await self.loadPyodide({ indexURL: PYODIDE_BASE });
      await pyodide.loadPackage("numpy");
      return pyodide;
    })();
  }
  return pyodideReadyPromise;
}

self.onmessage = async (event) => {
  const { id, code, testCode } = event.data || {};
  try {
    const pyodide = await ensurePyodide();
    const stdoutLines = [];
    const stderrLines = [];

    pyodide.setStdout({
      batched: (msg) => stdoutLines.push(msg),
    });
    pyodide.setStderr({
      batched: (msg) => stderrLines.push(msg),
    });

    const combinedCode = testCode ? `${code}\n\n${testCode}` : code;
    await pyodide.runPythonAsync(combinedCode);

    self.postMessage({
      id,
      ok: true,
      stdout: stdoutLines.join("\n"),
      stderr: stderrLines.join("\n"),
    });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      stdout: "",
      stderr: err && err.message ? err.message : String(err),
    });
  }
};
