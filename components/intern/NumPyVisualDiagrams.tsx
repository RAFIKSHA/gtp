"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, Terminal, X } from "lucide-react";
import type { InternLessonData } from "@/types/internship";

type VisualDiagramData = NonNullable<InternLessonData["visual_diagram"]>;

export function NumPyVisualDiagrams({
  diagram,
  embedded = false,
}: {
  diagram: VisualDiagramData;
  embedded?: boolean;
}) {
  const [zoomed, setZoomed] = useState(false);

  const renderDiagramBody = () => {
    switch (diagram.type) {
      case "marks_array": {
        const items = diagram.elements || [75, 80, 65, 90, 85];
        return (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {items.map((val, idx) => (
                <div
                  key={idx}
                  className="w-16 rounded-xl border border-[#6D28D9]/35 bg-[#FBF9FE] overflow-hidden text-center shadow-[0_1px_0_rgba(109,40,217,0.06)]"
                >
                  <div className="py-2.5 text-sm font-bold text-zinc-900">
                    {val}
                  </div>
                  <div className="py-0.5 text-[10px] font-intern-mono font-medium text-[#6D28D9] bg-violet-50 border-t border-violet-100">
                    [{idx}]
                  </div>
                </div>
              ))}
            </div>
            {diagram.label && (
              <div className="text-[11px] font-intern-mono text-zinc-500">
                {diagram.label}
              </div>
            )}
          </div>
        );
      }

      case "vectorization_flow": {
        const inputs = diagram.input_values || [10, 20, 30, 40];
        const outputs = diagram.output_values || [20, 40, 60, 80];
        return (
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="flex gap-2">
              {inputs.map((v, i) => (
                <div
                  key={i}
                  className="w-13 py-2 rounded-xl border border-stone-300 bg-white text-center font-intern-mono text-sm font-bold text-zinc-900"
                >
                  {v}
                </div>
              ))}
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-200 text-xs font-bold text-[#6D28D9]">
              <span>{diagram.operator || "× 2"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="flex gap-2">
              {outputs.map((v, i) => (
                <div
                  key={i}
                  className="w-13 py-2 rounded-xl border border-[#6D28D9] bg-violet-50/70 text-center font-intern-mono text-sm font-bold text-[#5B21B6]"
                >
                  {v}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case "list_vs_numpy": {
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-stone-200 bg-[#FAF9F7] space-y-2.5">
              <div className="text-xs font-bold text-zinc-800">
                Python List (Object Pointers)
              </div>
              <div className="flex gap-2 items-center">
                {[10, 20, 30, 40].map((v, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="w-10 h-7 rounded-md border border-stone-300 bg-white text-[10px] font-intern-mono flex items-center justify-center text-zinc-500">
                      ptr
                    </div>
                    <span className="text-zinc-400 text-[11px]">↓</span>
                    <div className="w-11 h-8 rounded-md border border-dashed border-stone-400 bg-white text-xs font-bold flex items-center justify-center text-zinc-800">
                      {v}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] font-intern-mono text-zinc-600">
                [10, 20, 30, 40] * 2 → [10, 20, 30, 40, 10, 20, 30, 40]
              </p>
            </div>

            <div className="p-4 rounded-xl border border-violet-300 bg-violet-50/40 space-y-2.5">
              <div className="text-xs font-bold text-[#6D28D9]">
                NumPy ndarray (Contiguous Memory)
              </div>
              <div className="inline-flex border border-[#6D28D9] rounded-xl overflow-hidden bg-white">
                {[10, 20, 30, 40].map((v, i) => (
                  <div
                    key={i}
                    className={`w-12 h-11 flex items-center justify-center font-intern-mono text-sm font-bold text-zinc-900 ${
                      i > 0 ? "border-l border-violet-200" : ""
                    }`}
                  >
                    {v}
                  </div>
                ))}
              </div>
              <p className="text-[11px] font-intern-mono text-[#6D28D9] font-semibold">
                np.array([10, 20, 30, 40]) * 2 → [20 40 60 80]
              </p>
            </div>
          </div>
        );
      }

      case "import_pipeline": {
        return (
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-3 rounded-xl border border-stone-300 bg-[#FAF9F7]">
              <div className="text-[10px] uppercase font-semibold text-zinc-400">
                Library Package
              </div>
              <div className="font-intern-mono text-sm font-bold text-zinc-900">numpy</div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6D28D9]" />
            <div className="px-4 py-3 rounded-xl border border-violet-300 bg-violet-50">
              <div className="text-[10px] uppercase font-semibold text-[#6D28D9]">
                Standard Alias
              </div>
              <div className="font-intern-mono text-sm font-bold text-[#5B21B6]">
                import numpy as np
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6D28D9]" />
            <div className="px-4 py-3 rounded-xl border border-[#2563EB]/40 bg-blue-50/40">
              <div className="text-[10px] uppercase font-semibold text-[#2563EB]">
                Ready to Call
              </div>
              <div className="font-intern-mono text-sm font-bold text-zinc-900">
                np.array([10, 20, 30])
              </div>
            </div>
          </div>
        );
      }

      case "ndarray_dimensions": {
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-stone-200 bg-[#FAF9F7] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-zinc-900">1D Array</span>
                <span className="px-2 py-0.5 rounded bg-violet-100 text-[#6D28D9] text-[10px] font-intern-mono font-bold">
                  ndim=1 · (4,)
                </span>
              </div>
              <div className="inline-flex border border-[#6D28D9] rounded-lg overflow-hidden bg-white">
                {[10, 20, 30, 40].map((n, i) => (
                  <div
                    key={i}
                    className={`w-10 h-9 flex items-center justify-center font-intern-mono text-xs font-bold ${
                      i > 0 ? "border-l border-violet-200" : ""
                    }`}
                  >
                    {n}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-zinc-500">Single axis (4 elements)</p>
            </div>

            <div className="p-4 rounded-xl border border-stone-200 bg-[#FAF9F7] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-zinc-900">2D Array</span>
                <span className="px-2 py-0.5 rounded bg-violet-100 text-[#6D28D9] text-[10px] font-intern-mono font-bold">
                  ndim=2 · (2, 3)
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] font-intern-mono text-zinc-500 pl-10">
                  <span className="w-9 text-center">Col 0</span>
                  <span className="w-9 text-center">Col 1</span>
                  <span className="w-9 text-center">Col 2</span>
                </div>
                {[
                  [10, 20, 30],
                  [40, 50, 60],
                ].map((row, rIdx) => (
                  <div key={rIdx} className="flex items-center gap-2">
                    <span className="w-8 text-[10px] font-intern-mono text-zinc-500">
                      Row {rIdx}
                    </span>
                    <div className="inline-flex border border-[#6D28D9] rounded-lg overflow-hidden bg-white">
                      {row.map((val, cIdx) => (
                        <div
                          key={cIdx}
                          className={`w-9 h-8 flex items-center justify-center font-intern-mono text-xs font-bold ${
                            cIdx > 0 ? "border-l border-violet-200" : ""
                          }`}
                        >
                          {val}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-zinc-500">2 rows × 3 columns (size = 6)</p>
            </div>

            <div className="p-4 rounded-xl border border-stone-200 bg-[#FAF9F7] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-zinc-900">3D Array</span>
                <span className="px-2 py-0.5 rounded bg-violet-100 text-[#6D28D9] text-[10px] font-intern-mono font-bold">
                  ndim=3 · (2, 2, 2)
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                {[0, 1].map((layer) => (
                  <div key={layer} className="space-y-1">
                    <span className="text-[10px] font-intern-mono font-semibold text-[#6D28D9]">
                      Depth {layer}
                    </span>
                    <div className="border border-[#6D28D9] rounded-lg bg-white p-1 space-y-1">
                      {[0, 1].map((r) => (
                        <div key={r} className="flex gap-1">
                          {[0, 1].map((c) => (
                            <div
                              key={c}
                              className="w-7 h-6 rounded bg-violet-50 border border-violet-200 text-[10px] font-intern-mono font-bold flex items-center justify-center"
                            >
                              {layer * 4 + r * 2 + c + 1}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-zinc-500">2 stacked 2×2 matrices (size = 8)</p>
            </div>
          </div>
        );
      }

      case "colab_and_terminal_guide": {
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900">
                  Method A: Google Colab Interface Guide
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">
                  Cloud Notebook
                </span>
              </div>
              <div className="rounded-lg border border-stone-300 bg-white overflow-hidden">
                <div className="px-3 py-1.5 bg-stone-100 border-b border-stone-200 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-zinc-700">
                    colab.research.google.com · File → New notebook
                  </span>
                  <span className="px-2 py-0.5 rounded bg-violet-100 text-[#6D28D9] font-semibold">
                    + Code Cell
                  </span>
                </div>
                <div className="p-3 flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-zinc-900 text-white text-xs flex items-center justify-center shrink-0">
                    ▶
                  </span>
                  <code className="font-intern-mono text-xs text-zinc-900">
                    import numpy as np
                    <br />
                    print(np.__version__)
                  </code>
                </div>
                <div className="px-3 py-2 bg-stone-50 border-t border-stone-200 text-xs font-intern-mono text-emerald-700">
                  Output Area → 2.x.x
                </div>
              </div>
              <ul className="space-y-1 text-[11px] text-zinc-600">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9]" />
                  <span>Click <strong>▶ (Run)</strong> or press <code>Shift + Enter</code> to run the cell.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#12131A] text-zinc-100 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  Method B: Verified Terminal Output
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-semibold">
                  Real pip Output
                </span>
              </div>
              <pre className="text-[11px] font-intern-mono text-emerald-300 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                {diagram.verified_terminal ||
                  "$ python -m pip install numpy\nSuccessfully installed numpy-2.2.6\n$ python -c \"import numpy as np; print(np.__version__)\"\n2.2.6"}
              </pre>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  if (embedded) {
    return (
      <div className="pt-1 space-y-2">
        {renderDiagramBody()}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-intern-serif text-base font-bold text-zinc-900">
          {diagram.title}
        </h3>
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6D28D9] hover:underline cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Expand</span>
        </button>
      </div>

      {renderDiagramBody()}

      {diagram.caption && (
        <p className="text-xs text-zinc-500 pt-1">{diagram.caption}</p>
      )}

      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/75 flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <div
            className="bg-white rounded-2xl border border-stone-200 max-w-4xl w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h4 className="font-intern-serif text-base font-bold text-zinc-900">
                {diagram.title}
              </h4>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-1 rounded hover:bg-stone-100 text-zinc-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderDiagramBody()}
            {diagram.caption && (
              <p className="text-xs text-zinc-500">{diagram.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
