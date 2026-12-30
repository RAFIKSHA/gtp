"use client";

import React, { useState } from "react";
import { Check, Copy, Folder, Globe, Lightbulb, Terminal } from "lucide-react";
import type {
  InternScreenWalkthrough,
  InternVisualScreenScene,
} from "@/types/internship";

const TOP_MENU = ["File", "Edit", "Selection", "View", "Go", "Run", "Terminal", "Help"];

function highlightCodeLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith("#")) {
    return <span className="text-[#6a9955]">{line}</span>;
  }
  if (trimmed.startsWith("@")) {
    return <span className="text-[#dcdcaa]">{line}</span>;
  }
  // Simple lightweight Python/HTML token coloring for visual screen preview
  const parts = line.split(/(\b(?:from|import|def|return|if|else|elif|for|in|try|except|with|as|not|and|or)\b|'[^']*'|"[^"]*")/g);
  return parts.map((part, i) => {
    if (!part) return null;
    if (/^(from|import|def|return|if|else|elif|for|in|try|except|with|as|not|and|or)$/.test(part)) {
      return (
        <span key={i} className="text-[#c586c0]">
          {part}
        </span>
      );
    }
    if ((part.startsWith("'") && part.endsWith("'")) || (part.startsWith('"') && part.endsWith('"'))) {
      return (
        <span key={i} className="text-[#ce9178]">
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function ScreenIllustration({ scene }: { scene: InternVisualScreenScene }) {
  if (scene.kind === "desktop_folder") {
    const folderName = scene.folder_name || "student-management-system";
    return (
      <div className="overflow-x-auto pb-1">
        <div className="relative w-[780px] h-[290px] rounded-xl overflow-hidden border border-zinc-700 bg-gradient-to-br from-[#0f4c81] to-[#3a86c8] select-none font-sans text-[13px] text-zinc-900">
          {/* Desktop Context Menu */}
          <div className="absolute left-[220px] top-[46px] w-[195px] bg-[#f7f7f7] rounded-lg p-1.5 shadow-xl border border-black/10 space-y-0.5">
            <div className="px-2.5 py-1 text-xs">View ›</div>
            <div className="px-2.5 py-1 text-xs">Sort by ›</div>
            <div className="px-2.5 py-1 text-xs">Refresh</div>
            <div className="px-2.5 py-1 text-xs rounded bg-[#ffb020]/30 outline-2 outline-[#ffb020] flex items-center justify-between font-semibold">
              <span>New ›</span>
              <span className="inline-flex items-center justify-center w-[19px] h-[19px] rounded-full bg-[#ffb020] text-black text-[11px] font-bold">
                1
              </span>
            </div>
            <div className="px-2.5 py-1 text-xs">Display settings</div>
          </div>

          {/* Submenu */}
          <div className="absolute left-[420px] top-[126px] w-[195px] bg-[#f7f7f7] rounded-lg p-1.5 shadow-xl border border-black/10 space-y-0.5">
            <div className="px-2.5 py-1 text-xs rounded bg-[#ffb020]/30 outline-2 outline-[#ffb020] flex items-center justify-between font-semibold">
              <span>📁 Folder</span>
              <span className="inline-flex items-center justify-center w-[19px] h-[19px] rounded-full bg-[#ffb020] text-black text-[11px] font-bold">
                2
              </span>
            </div>
            <div className="px-2.5 py-1 text-xs">Shortcut</div>
            <div className="px-2.5 py-1 text-xs">Text Document</div>
          </div>

          {/* Created Folder Icon */}
          <div className="absolute left-[24px] top-[34px] w-[165px] text-center text-white">
            <div className="text-[42px] leading-none">📁</div>
            <div className="mt-1.5 text-xs font-medium bg-black/25 rounded px-2 py-0.5 inline-flex items-center gap-1.5">
              <span>{folderName}</span>
              <span className="inline-flex items-center justify-center w-[19px] h-[19px] rounded-full bg-[#ffb020] text-black text-[11px] font-bold shrink-0">
                3
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (scene.kind === "excel") {
    const excelTabs = ["File", "Home", "Insert", "Page Layout", "Formulas", "Data", "Review", "View"];
    const cols = scene.excel_columns || ["A", "B", "C", "D", "E"];
    return (
      <div className="overflow-x-auto pb-1">
        <div className="w-[780px] rounded-xl overflow-hidden border border-zinc-400 bg-white text-zinc-900 font-sans shadow-sm text-xs">
          {/* Excel Green Title Bar */}
          <div className="bg-[#217346] text-white px-3.5 py-1.5 flex items-center justify-between text-[11px] font-semibold">
            <span>📊 Microsoft Excel — {scene.tab_title || "Analytics_Workbook.xlsx"}</span>
            <span className="opacity-80">AutoSave On &nbsp; — &nbsp; ▢ &nbsp; ✕</span>
          </div>

          {/* Ribbon Tabs */}
          <div className="bg-[#f3f3f3] border-b border-zinc-200 px-2.5 py-1 flex items-center gap-1.5 text-[11px]">
            {excelTabs.map((t) => {
              const hot = scene.ribbon_active_tab === t;
              return (
                <span
                  key={t}
                  className={`px-2.5 py-0.5 rounded ${
                    hot
                      ? "bg-[#ffb020]/35 outline-2 outline-[#ffb020] font-bold text-[#14532d]"
                      : "text-zinc-700"
                  }`}
                >
                  {t}
                </span>
              );
            })}
          </div>

          {/* Mini Ribbon Action Toolbar (Shows Exact Tool Button to Click) */}
          {scene.ribbon_buttons && scene.ribbon_buttons.length > 0 && (
            <div className="bg-[#f8f9fa] border-b border-zinc-300 px-3 py-1.5 flex flex-wrap items-center gap-2 text-[11px]">
              {scene.ribbon_buttons.map((rb, rIdx) => (
                <span
                  key={rIdx}
                  className={`px-2.5 py-1 rounded-md border inline-flex items-center gap-1.5 ${
                    rb.hot
                      ? "bg-[#ffb020]/30 border-[#ffb020] outline-2 outline-[#ffb020] font-bold text-zinc-950"
                      : "bg-white border-zinc-300 text-zinc-700"
                  }`}
                >
                  <span>{rb.label}</span>
                  {rb.pin && (
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#ffb020] text-black text-[10px] font-bold">
                      {rb.pin}
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}

          {/* Formula Bar */}
          <div className="bg-white border-b border-zinc-300 px-2.5 py-1.5 flex items-center gap-2 text-[11.5px]">
            <span className="px-2 py-0.5 rounded border border-zinc-300 bg-zinc-50 font-mono font-bold text-zinc-800 min-w-[54px] text-center">
              {scene.active_cell || "A1"}
            </span>
            <span className="font-serif italic font-bold text-[#217346] px-1">fx</span>
            <span className="flex-1 px-2.5 py-0.5 rounded border border-zinc-300 bg-[#ffb020]/15 font-mono text-zinc-900 truncate">
              {scene.formula_bar || ""}
            </span>
          </div>

          {/* Main Grid + Optional Pivot/PowerQuery Side Pane */}
          <div className="relative bg-white flex">
            <div className="flex-1 min-w-0 overflow-hidden">
              <table className="w-full border-collapse table-fixed text-[11.5px]">
                <thead>
                  <tr className="bg-[#f8f9fa] text-zinc-600 font-semibold">
                    <th className="w-9 border border-zinc-300 py-1 text-center bg-[#f1f3f5]" />
                    {cols.map((c) => (
                      <th key={c} className="border border-zinc-300 py-1 px-2 text-center truncate">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(scene.excel_rows || []).map((row) => (
                    <tr key={row.row_num}>
                      <td className="border border-zinc-300 bg-[#f1f3f5] text-zinc-600 text-center font-semibold py-1">
                        {row.row_num}
                      </td>
                      {row.cells.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`border border-zinc-300 px-2 py-1 font-mono ${
                            cell.hot
                              ? "bg-[#ffb020]/25 outline-2 outline-[#16a34a] font-bold text-zinc-950"
                              : cell.header
                              ? "bg-[#e9f5ee] font-bold text-[#14532d] font-sans"
                              : cell.badge === "ok"
                              ? "bg-emerald-50 text-emerald-800 font-semibold"
                              : cell.badge === "warn"
                              ? "bg-amber-50 text-amber-800 font-semibold"
                              : cell.badge === "info"
                              ? "bg-violet-50 text-[#5B21B6] font-semibold"
                              : "text-zinc-800"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 min-w-0">
                            <span className="truncate">{cell.text}</span>
                            {cell.pin && (
                              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#ffb020] text-black text-[10px] font-bold shrink-0 font-sans">
                                {cell.pin}
                              </span>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {scene.pivot_pane && (
              <div className="w-[215px] border-l border-zinc-300 bg-[#f8f9fa] p-2.5 text-[11px] space-y-2 shrink-0">
                <div className="font-bold text-[#14532d] border-b border-zinc-200 pb-1">
                  PivotTable Fields
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="p-1.5 rounded bg-white border border-zinc-200">
                    <div className="text-[10px] font-bold text-zinc-500">Rows</div>
                    <div className="font-semibold text-zinc-800 truncate">
                      {(scene.pivot_pane.rows || ["—"]).join(", ")}
                    </div>
                  </div>
                  <div className="p-1.5 rounded bg-white border border-zinc-200">
                    <div className="text-[10px] font-bold text-zinc-500">Columns</div>
                    <div className="font-semibold text-zinc-800 truncate">
                      {(scene.pivot_pane.columns || ["—"]).join(", ")}
                    </div>
                  </div>
                  <div className="p-1.5 rounded bg-white border border-zinc-200">
                    <div className="text-[10px] font-bold text-zinc-500">Filters</div>
                    <div className="font-semibold text-zinc-800 truncate">
                      {(scene.pivot_pane.filters || ["—"]).join(", ")}
                    </div>
                  </div>
                  <div className="p-1.5 rounded bg-emerald-50 border border-emerald-200">
                    <div className="text-[10px] font-bold text-emerald-700">Values (∑)</div>
                    <div className="font-semibold text-emerald-900 truncate">
                      {(scene.pivot_pane.values || ["—"]).join(", ")}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {scene.pq_steps && scene.pq_steps.length > 0 && (
              <div className="w-[215px] border-l border-zinc-300 bg-[#f8f9fa] p-2.5 text-[11px] space-y-1.5 shrink-0">
                <div className="font-bold text-[#14532d] border-b border-zinc-200 pb-1">
                  Query Settings · Applied Steps
                </div>
                {scene.pq_steps.map((ps, pIdx) => (
                  <div
                    key={pIdx}
                    className={`px-2 py-1 rounded border text-[10.5px] font-medium truncate ${
                      pIdx === scene.pq_steps!.length - 1
                        ? "bg-[#ffb020]/25 border-[#ffb020] font-bold text-zinc-950"
                        : "bg-white border-zinc-200 text-zinc-700"
                    }`}
                  >
                    {pIdx + 1}. {ps}
                  </div>
                ))}
              </div>
            )}

            {scene.excel_dialog && (
              <div className="absolute right-4 top-3 w-[285px] bg-white border-2 border-[#217346] rounded-lg p-3 shadow-2xl space-y-2 z-10 text-[11px]">
                <div className="font-bold text-[#14532d] border-b border-zinc-200 pb-1">
                  {scene.excel_dialog.title}
                </div>
                <div className="space-y-1">
                  {scene.excel_dialog.items.map((it, iIdx) => (
                    <div
                      key={iIdx}
                      className={`px-2 py-1 rounded flex items-center justify-between gap-2 ${
                        it.hot ? "bg-[#ffb020]/30 outline-2 outline-[#ffb020] font-bold" : "bg-zinc-50"
                      }`}
                    >
                      <span>
                        {typeof it.checked === "boolean" ? (it.checked ? "☑ " : "☐ ") : ""}
                        {it.label}
                      </span>
                      {it.value && <span className="font-mono text-zinc-700">{it.value}</span>}
                    </div>
                  ))}
                </div>
                {scene.excel_dialog.action_label && (
                  <div className="pt-1 text-right">
                    <span className="inline-block px-3 py-1 rounded bg-[#217346] text-white font-semibold">
                      {scene.excel_dialog.action_label}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Optional Embedded Chart / Dashboard Strip */}
          {scene.excel_chart && (
            <div className="p-3 bg-[#faf9f7] border-t border-zinc-200 space-y-2">
              <div className="text-[11px] font-bold text-[#14532d]">{scene.excel_chart.title}</div>
              <div className="grid grid-cols-4 gap-2">
                {scene.excel_chart.bars.map((b, bIdx) => (
                  <div key={bIdx} className="p-2 rounded-lg bg-white border border-zinc-200 space-y-1">
                    <div className="flex justify-between text-[10px] font-semibold text-zinc-700">
                      <span className="truncate">{b.label}</span>
                      <span className="text-[#217346]">{b.value}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                      <div className="h-full bg-[#217346] rounded-full" style={{ width: `${b.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sheet Tabs Strip */}
          <div className="bg-[#f3f3f3] border-t border-zinc-300 px-3 py-1 flex items-center gap-1.5 text-[11px]">
            {(scene.sheet_tabs || ["Sheet1"]).map((tab, tIdx) => (
              <span
                key={tab}
                className={`px-2.5 py-0.5 rounded-t border-b-2 ${
                  tIdx === 0
                    ? "bg-white border-[#217346] font-bold text-[#217346]"
                    : "text-zinc-600 border-transparent"
                }`}
              >
                {tab}
              </span>
            ))}
            <span className="ml-auto text-zinc-500 font-medium">Ready</span>
          </div>
        </div>
      </div>
    );
  }

  if (scene.kind === "browser") {
    const bp = scene.body_preview || {};
    return (
      <div className="overflow-x-auto pb-1">
        <div className="w-[780px] rounded-xl overflow-hidden border border-zinc-400 bg-white text-zinc-900 font-sans shadow-sm">
          {/* Chrome Tab Strip */}
          <div className="bg-[#dee1e6] px-3.5 py-1.5 text-xs font-medium text-zinc-700 flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-zinc-600" />
            <span>{scene.tab_title || scene.url || "127.0.0.1:5000"} ✕</span>
          </div>
          {/* URL Address Bar */}
          <div className="px-3 py-2 border-b border-zinc-200 flex items-center gap-2 text-xs text-zinc-500">
            <span>← → ⟳</span>
            <span className="flex-1 bg-[#ffb020]/25 outline-2 outline-[#ffb020] rounded-full px-3.5 py-1 text-zinc-900 font-mono text-xs">
              {scene.url || "http://127.0.0.1:5000"}
            </span>
          </div>

          {/* Rendered Page Preview */}
          <div className="p-5 bg-[#f8fafc] min-h-[155px] space-y-3 text-sm">
            {bp.flash && (
              <div
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                  bp.flash.kind === "success"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                    : "bg-red-50 border-red-300 text-red-700"
                }`}
              >
                {bp.flash.text}
              </div>
            )}

            {bp.heading && <h4 className="text-lg font-bold text-zinc-900 m-0">{bp.heading}</h4>}
            {bp.subtitle && <p className="text-xs text-zinc-600 m-0">{bp.subtitle}</p>}

            {bp.badges && bp.badges.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {bp.badges.map((b, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 rounded-full bg-violet-100 text-[#6D28D9] text-[11px] font-semibold"
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}

            {bp.bullets && bp.bullets.length > 0 && (
              <ul className="list-disc pl-5 text-xs text-zinc-700 space-y-1">
                {bp.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}

            {bp.table_headers && bp.table_rows && (
              <table className="w-full text-left border-collapse bg-white rounded-lg overflow-hidden border border-zinc-200 text-xs">
                <thead className="bg-zinc-100 text-zinc-700">
                  <tr>
                    {bp.table_headers.map((h, i) => (
                      <th key={i} className="px-3 py-2 border-b border-zinc-200 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bp.table_rows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-zinc-100 last:border-0">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-zinc-700">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {bp.form_fields && bp.form_fields.length > 0 && (
              <div className="bg-white border border-zinc-200 rounded-lg p-3.5 max-w-md space-y-2">
                {bp.form_fields.map((f, fIdx) => (
                  <div key={fIdx} className="space-y-0.5">
                    <div className="text-[11px] font-semibold text-zinc-700">{f.label}</div>
                    <div className="px-2.5 py-1.5 rounded border border-zinc-300 bg-zinc-50 text-xs text-zinc-600">
                      {f.value || f.placeholder || "..."}
                    </div>
                  </div>
                ))}
                <div className="inline-block px-3 py-1 rounded bg-[#6D28D9] text-white text-xs font-semibold">
                  {bp.submit_label || "Submit"}
                </div>
              </div>
            )}

            {bp.raw_lines && bp.raw_lines.length > 0 && (
              <pre className="p-3 rounded-lg bg-zinc-100 border border-zinc-200 text-xs font-mono text-zinc-800 whitespace-pre-wrap">
                {bp.raw_lines.join("\n")}
              </pre>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Default: VS Code / Antigravity IDE Screen Illustration
  const hasTerminal = Boolean(scene.terminal_lines && scene.terminal_lines.length > 0);
  const hasCode = Boolean(scene.code_lines && scene.code_lines.length > 0);

  return (
    <div className="overflow-x-auto pb-1">
      <div className="relative w-[780px] min-h-[380px] max-h-[460px] rounded-xl overflow-hidden border border-zinc-700 bg-[#1f1f1f] text-[#cccccc] flex flex-col font-sans text-[13px]">
        {/* Menu Bar */}
        <div className="bg-[#181818] px-2.5 py-1.5 flex items-center gap-1 text-xs border-b border-[#2b2b2b]">
          {TOP_MENU.map((m) => (
            <span
              key={m}
              className={`px-2 py-0.5 rounded ${
                scene.menu_highlight === m
                  ? "bg-[#ffb020]/30 outline-2 outline-[#ffb020] text-white font-semibold"
                  : ""
              }`}
            >
              {m}
            </span>
          ))}
          <span className="ml-auto text-zinc-400 tracking-widest">— ▢ ✕</span>
        </div>

        {/* Main Body */}
        <div className="flex-1 flex min-h-0">
          {/* Activity Rail */}
          <div className="w-10 bg-[#181818] text-center py-2 space-y-3 text-zinc-400 text-sm shrink-0">
            <div>🗐</div>
            <div>🔍</div>
            <div>⑂</div>
            <div>▷</div>
            <div>⊞</div>
          </div>

          {/* Explorer Sidebar */}
          <div className="w-[225px] bg-[#181818] border-l border-[#2b2b2b] p-2.5 text-xs shrink-0 space-y-1.5">
            <div className="text-[#999] text-[10px] font-semibold tracking-wider">EXPLORER</div>
            {scene.explorer_empty ? (
              <div className="space-y-2.5 pt-1">
                <p className="text-zinc-400 text-[11px]">No folder opened</p>
                <div className="inline-block bg-[#0078d4] text-white px-3 py-1 rounded text-[11px] outline-2 outline-[#ffb020]">
                  Open Folder
                </div>
              </div>
            ) : (
              <div className="space-y-0.5">
                <div className="font-bold text-[10px] tracking-wide text-zinc-200 flex items-center justify-between">
                  <span className="truncate">⌄ {scene.explorer_root || "STUDENT-MANAGEMENT-SYSTEM"}</span>
                  <span className="text-zinc-400 shrink-0">🗎 🗀</span>
                </div>
                {(scene.explorer_files || []).map((f, idx) => (
                  <div
                    key={idx}
                    style={{ paddingLeft: `${(f.indent || 0) * 12 + 10}px` }}
                    className={`py-0.5 px-1.5 rounded text-[11px] flex items-center gap-1.5 truncate ${
                      f.hot
                        ? "bg-[#ffb020]/30 outline-2 outline-[#ffb020] text-white font-semibold"
                        : "text-zinc-300"
                    }`}
                  >
                    {f.folder ? (
                      <Folder className="w-3 h-3 text-amber-300 shrink-0" />
                    ) : null}
                    <span className="truncate">{f.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Center Editor + Terminal */}
          <div className="flex-1 min-w-0 flex flex-col">
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
              {scene.open_tab ? (
                <>
                  <div className="bg-[#181818] border-b border-[#2b2b2b] flex">
                    <span className="px-3 py-1.5 bg-[#1f1f1f] border-t-2 border-[#0078d4] text-xs text-white font-mono">
                      {scene.open_tab} ✕
                    </span>
                  </div>
                  <div className="p-2 font-mono text-[11px] leading-[1.45] overflow-hidden flex-1">
                    {hasCode ? (
                      scene.code_lines!.slice(0, 14).map((line, i) => (
                        <div key={i} className="flex whitespace-pre">
                          <span className="w-7 text-right pr-3 text-[#666] select-none shrink-0">
                            {i + 1}
                          </span>
                          <code className="flex-1 min-w-0 whitespace-pre-wrap break-all">
                            {highlightCodeLine(line)}
                          </code>
                        </div>
                      ))
                    ) : (
                      <div className="flex whitespace-pre">
                        <span className="w-7 text-right pr-3 text-[#666]">1</span>
                        <span> </span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-[#555]">
                  <div className="text-4xl leading-none">⌘</div>
                  <div className="text-[11px] mt-2">Show All Commands: Ctrl+Shift+P</div>
                </div>
              )}
            </div>

            {hasTerminal && (
              <div className="border-t border-[#444] bg-[#181818] px-3 py-2 font-mono text-[11.5px] leading-[1.5] min-h-[145px] shrink-0">
                <div className="flex items-center gap-3 text-[10.5px] text-zinc-400 font-sans mb-1.5">
                  <span>PROBLEMS</span>
                  <span>OUTPUT</span>
                  <span className="text-white underline underline-offset-4 font-semibold">TERMINAL</span>
                  <span className="ml-auto">powershell ＋ ⌄ 🗑</span>
                </div>
                <div className="space-y-0.5">
                  {scene.terminal_lines!.map((tl, idx) => (
                    <div
                      key={idx}
                      className={`whitespace-pre-wrap break-all ${
                        tl.tone === "cmd"
                          ? "text-white font-semibold"
                          : tl.tone === "ok"
                          ? "text-[#4ade80]"
                          : tl.tone === "err"
                          ? "text-[#f87171]"
                          : "text-zinc-300"
                      }`}
                    >
                      {tl.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-[#0078d4] text-white text-[11px] px-3 py-0.5 flex items-center shrink-0">
          <span>⊗ 0 &nbsp; ⚠ 0</span>
          <span className="ml-auto">{scene.status_python || "Python 3.x (.venv)"}</span>
        </div>

        {/* Dropdown Overlay */}
        {scene.dropdown_items && scene.dropdown_items.length > 0 && (
          <div
            className={`absolute top-[30px] w-[275px] bg-[#252526] border border-[#555] rounded-md p-1.5 shadow-2xl text-xs space-y-0.5 ${
              scene.dropdown_pos === "terminal" ? "left-[305px]" : "left-[10px]"
            }`}
          >
            {scene.dropdown_items.map((d, i) => (
              <div
                key={i}
                className={`px-2.5 py-1 rounded flex items-center justify-between ${
                  d.hot
                    ? "bg-[#ffb020]/30 outline-2 outline-[#ffb020] text-white font-semibold"
                    : "text-zinc-200"
                }`}
              >
                <span>{d.label}</span>
                {d.shortcut && <kbd className="text-[10px] text-zinc-400">{d.shortcut}</kbd>}
              </div>
            ))}
          </div>
        )}

        {/* Command Palette Overlay */}
        {scene.command_palette && (
          <div className="absolute left-[185px] top-[34px] w-[445px] bg-[#252526] border border-[#555] rounded-md p-2 shadow-2xl text-xs space-y-1">
            <div className="px-2.5 py-1 rounded border border-[#0078d4] bg-[#1e1e1e] text-white font-mono">
              {scene.command_palette.query}
            </div>
            {scene.command_palette.options.map((opt, idx) => (
              <div
                key={idx}
                className={`px-2.5 py-1 rounded ${
                  opt.hot
                    ? "bg-[#ffb020]/30 outline-2 outline-[#ffb020] text-white font-semibold"
                    : "text-zinc-300"
                }`}
              >
                {opt.label}
              </div>
            ))}
          </div>
        )}

        {/* Trust Modal Overlay */}
        {scene.trust_modal_folder && (
          <div className="absolute left-[165px] top-[95px] w-[450px] bg-[#252526] border border-[#555] rounded-lg p-5 shadow-2xl space-y-3">
            <h4 className="text-sm font-bold text-white m-0">
              Do you trust the authors of the files in this folder?
            </h4>
            <p className="text-xs text-zinc-300 m-0 font-mono">{scene.trust_modal_folder}</p>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-3 py-1.5 rounded bg-[#0078d4] text-white text-xs font-semibold outline-2 outline-[#ffb020]">
                Yes, I trust the authors
              </span>
              <span className="px-3 py-1.5 rounded bg-[#444] text-zinc-200 text-xs">
                No, I don&apos;t trust
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function FlaskScreenWalkthrough({
  walkthrough,
}: {
  walkthrough: InternScreenWalkthrough;
}) {
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

  const handleCopy = async (text: string, stepNum: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedStep(stepNum);
    setTimeout(() => setCopiedStep(null), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Section Intro Banner */}
      <div className="bg-white rounded-2xl border border-[#e6e3df] p-5 sm:p-6 space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-100 text-[#6D28D9] text-[11px] font-bold uppercase tracking-wider">
          <Terminal className="w-3.5 h-3.5" />
          <span>Screen-by-Screen Guide (Hindi / Simple English)</span>
        </div>
        <h2 className="font-intern-serif text-xl sm:text-2xl font-bold text-zinc-900">
          {walkthrough.intro_title}
        </h2>
        <p className="text-sm text-zinc-700 leading-relaxed">{walkthrough.intro_subtitle}</p>
        {walkthrough.prereq_note && (
          <div className="p-3 rounded-xl bg-[#faf9f7] border border-[#e6e3df] text-xs text-zinc-700">
            <strong>Shuru karne se pehle:</strong> {walkthrough.prereq_note}
          </div>
        )}
        {walkthrough.disclaimer && (
          <p className="text-[11px] text-zinc-500">{walkthrough.disclaimer}</p>
        )}
      </div>

      {/* Screen-by-Screen Step Cards */}
      {walkthrough.steps.map((st) => (
        <section
          key={st.step_number}
          className="bg-white rounded-2xl border border-[#e6e3df] p-5 sm:p-6 space-y-3"
        >
          <h3 className="text-base sm:text-lg font-bold text-zinc-900 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[#6d28d9] text-white text-xs font-bold grid place-items-center shrink-0">
              {st.step_number}
            </span>
            <span>{st.title}</span>
          </h3>

          <ul className="list-disc pl-6 space-y-1 text-xs sm:text-sm text-zinc-700">
            {st.bullets.map((b, bIdx) => (
              <li key={bIdx} className="leading-relaxed">
                {b}
              </li>
            ))}
          </ul>

          {st.detail_notes && st.detail_notes.length > 0 && (
            <div className="p-4 rounded-xl bg-[#faf9f7] border border-[#e6e3df] space-y-2 text-xs sm:text-sm text-zinc-700">
              {st.detail_notes.map((dn, dIdx) => (
                <p key={dIdx} className="leading-relaxed">
                  {dn}
                </p>
              ))}
            </div>
          )}

          {st.before_after && (
            <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-3">
              {st.before_after.title && (
                <div className="text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                  {st.before_after.title}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-rose-50/80 border border-rose-200 p-3 space-y-1.5">
                  <div className="font-bold text-rose-800">
                    ❌ {st.before_after.before_title}
                  </div>
                  <ul className="space-y-1 text-rose-950 font-mono text-[11.5px]">
                    {st.before_after.before_items.map((item, bIdx) => (
                      <li key={bIdx}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg bg-emerald-50/80 border border-emerald-200 p-3 space-y-1.5">
                  <div className="font-bold text-emerald-800">
                    ✅ {st.before_after.after_title}
                  </div>
                  <ul className="space-y-1 text-emerald-950 font-mono text-[11.5px]">
                    {st.before_after.after_items.map((item, aIdx) => (
                      <li key={aIdx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {st.before_after.why_it_matters && (
                <p className="text-xs text-zinc-700 leading-relaxed bg-white border border-stone-200 rounded-lg px-3 py-2">
                  <strong className="text-zinc-900">Samjho kya badla:</strong>{" "}
                  {st.before_after.why_it_matters}
                </p>
              )}
            </div>
          )}

          {st.command_or_code && (
            <div className="relative bg-[#11121a] text-[#4ade80] rounded-xl px-4 py-3 pr-24 font-mono text-xs overflow-x-auto whitespace-pre leading-relaxed">
              <button
                type="button"
                onClick={() => handleCopy(st.command_or_code!, st.step_number)}
                className="absolute right-2 top-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-zinc-200 text-zinc-900 text-[11px] font-sans font-semibold cursor-pointer"
              >
                {copiedStep === st.step_number ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <code>{st.command_or_code}</code>
            </div>
          )}

          {st.video && (
            <div className="rounded-xl overflow-hidden border border-stone-200 bg-[#0f1117] shadow-sm">
              {st.video.title && (
                <div className="px-4 py-2 bg-[#181a24] border-b border-zinc-800 flex items-center justify-between text-xs font-semibold text-zinc-100">
                  <span>▶ {st.video.title}</span>
                  <span className="px-2 py-0.5 rounded bg-violet-600 text-[10px] font-bold uppercase tracking-wider">
                    Animated Demo
                  </span>
                </div>
              )}
              <video
                src={st.video.url}
                controls
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="w-full aspect-video bg-[#0f1117] block"
              />
              {st.video.caption && (
                <div className="px-4 py-2 bg-[#181a24] border-t border-zinc-800 text-xs text-zinc-300 leading-relaxed">
                  {st.video.caption}
                </div>
              )}
            </div>
          )}

          {st.screen && <ScreenIllustration scene={st.screen} />}

          {st.success_check && (
            <div className="rounded-xl px-3.5 py-2.5 bg-[#ecfdf3] border border-[#bbf7d0] text-xs sm:text-sm text-emerald-950">
              ✅ <strong>Sahi hua to:</strong> {st.success_check}
            </div>
          )}

          {st.warning_tip && (
            <div className="rounded-xl px-3.5 py-2.5 bg-[#fff7ed] border border-[#fed7aa] text-xs sm:text-sm text-orange-950">
              ⚠️ {st.warning_tip}
            </div>
          )}
        </section>
      ))}

      {/* Code Samjho: Line by Line */}
      {walkthrough.code_parts && walkthrough.code_parts.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#e6e3df] p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-bold text-zinc-900">📖 Code samjho: line by line</h3>

          {walkthrough.code_flow && (
            <div className="rounded-xl bg-[#f1ecfb] px-4 py-3 text-xs sm:text-sm font-medium text-zinc-900">
              {walkthrough.code_flow}
            </div>
          )}

          <div className="space-y-4">
            {walkthrough.code_parts.map((part, pIdx) => (
              <div key={pIdx} className="space-y-2 pt-2 border-t border-stone-100 first:border-0 first:pt-0">
                <div className="text-sm font-bold text-zinc-900">
                  {part.title || `Part ${pIdx + 1}`}
                </div>
                <pre className="rounded-xl bg-[#1f1f1f] text-zinc-100 px-4 py-3 text-xs font-mono whitespace-pre-wrap break-words leading-relaxed">
                  <code>{part.code}</code>
                </pre>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-zinc-700">
                  {part.points.map((pt, ptIdx) => (
                    <li key={ptIdx}>
                      <code className="bg-[#f1ecfb] text-[#5B21B6] px-1.5 py-0.5 rounded font-mono text-[11px]">
                        {pt.token}
                      </code>{" "}
                      : {pt.meaning}
                    </li>
                  ))}
                </ul>
                {part.analogy && (
                  <div className="bg-[#f6f5f2] border-l-[3px] border-[#6d28d9] px-3.5 py-2 text-xs text-zinc-700 flex items-start gap-2">
                    <Lightbulb className="w-3.5 h-3.5 text-[#6d28d9] shrink-0 mt-0.5" />
                    <span>{part.analogy}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {walkthrough.try_yourself && walkthrough.try_yourself.length > 0 && (
            <div className="pt-3 border-t border-stone-200 space-y-1.5">
              <h4 className="text-sm font-bold text-zinc-900">Khud karke dekho (server chalte hue)</h4>
              <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm text-zinc-700">
                {walkthrough.try_yourself.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {walkthrough.submit_tip && (
        <div className="bg-white rounded-2xl border border-[#e6e3df] p-5 text-xs sm:text-sm text-zinc-700 space-y-1">
          <h4 className="text-base font-bold text-zinc-900">Submit karne ke liye</h4>
          <p>{walkthrough.submit_tip}</p>
        </div>
      )}
    </div>
  );
}
