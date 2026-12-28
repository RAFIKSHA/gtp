"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  CheckCircle2,
  Eraser,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from "lucide-react";
import { runPythonInSandbox, type SandboxRunResult } from "@/lib/intern/pythonSandbox";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-[240px] bg-slate-950 text-slate-400 text-xs flex items-center justify-center">
      Loading Monaco Editor...
    </div>
  ),
});

interface PythonPracticeLabProps {
  title?: string;
  initialCode: string;
  expectedOutput?: string;
  testCode?: string;
  height?: number;
  onTestPass?: () => void;
  externalCodeSync?: { code: string; nonce: number } | null;
}

export function PythonPracticeLab({
  title = "CodexPetra Python Practice Lab",
  initialCode,
  expectedOutput,
  testCode,
  height = 240,
  onTestPass,
  externalCodeSync,
}: PythonPracticeLabProps) {
  const [code, setCode] = useState(initialCode);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SandboxRunResult | null>(null);
  const [testPassed, setTestPassed] = useState<boolean | null>(null);

  useEffect(() => {
    setCode(initialCode);
    setResult(null);
    setTestPassed(null);
  }, [initialCode]);

  useEffect(() => {
    if (externalCodeSync) {
      setCode(externalCodeSync.code);
      setResult(null);
      setTestPassed(null);
    }
  }, [externalCodeSync]);

  const handleRun = async (withTests: boolean) => {
    setRunning(true);
    setTestPassed(null);
    const res = await runPythonInSandbox(code, withTests ? testCode : undefined);
    setResult(res);
    if (withTests && testCode) {
      if (res.ok) {
        setTestPassed(true);
        onTestPass?.();
      } else {
        setTestPassed(false);
      }
    }
    setRunning(false);
  };

  const handleReset = () => {
    setCode(initialCode);
    setResult(null);
    setTestPassed(null);
  };

  const handleClear = () => {
    setCode("");
    setResult(null);
    setTestPassed(null);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* Toolbar */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#7C3AED]" />
          <span className="text-xs font-bold text-slate-900">{title}</span>
          <span className="px-2 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200 text-[10px] font-semibold">
            Python + NumPy Sandbox
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => handleRun(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            {running ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>Run Code</span>
          </button>

          {testCode && (
            <button
              type="button"
              disabled={running}
              onClick={() => handleRun(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Check & Submit</span>
            </button>
          )}
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="border-b border-slate-200">
        <MonacoEditor
          height={`${height}px`}
          language="python"
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>

      {/* Output & Test Results */}
      <div className="p-4 bg-slate-950 text-slate-100 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="font-semibold uppercase tracking-wider">
            Execution Output
          </span>
          {result && <span>{result.durationMs} ms</span>}
        </div>

        {testPassed === true && (
          <div className="p-2.5 rounded-lg bg-emerald-950/70 border border-emerald-700 text-emerald-300 text-xs flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>All test cases passed!</span>
          </div>
        )}
        {testPassed === false && (
          <div className="p-2.5 rounded-lg bg-red-950/70 border border-red-700 text-red-300 text-xs flex items-center gap-2 font-semibold">
            <XCircle className="w-4 h-4 shrink-0" />
            <span>Test assertion did not pass. Inspect output and retry.</span>
          </div>
        )}

        {!result ? (
          <p className="text-xs text-slate-400 font-mono">
            Click &ldquo;Run Code&rdquo; to execute Python + NumPy inside the isolated browser sandbox.
          </p>
        ) : result.stderr ? (
          <pre className="text-xs font-mono text-red-300 whitespace-pre-wrap overflow-x-auto leading-relaxed">
            {result.stderr}
          </pre>
        ) : (
          <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap overflow-x-auto leading-relaxed">
            {result.stdout || "(Program finished with no printed output)"}
          </pre>
        )}

        {expectedOutput && (
          <div className="pt-2 border-t border-slate-800">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Expected Output Reference:
            </span>
            <pre className="mt-1 text-xs font-mono text-slate-300 whitespace-pre-wrap">
              {expectedOutput}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
