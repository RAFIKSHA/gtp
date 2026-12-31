"use client";

import React, { useMemo, useState } from "react";
import { CheckSquare, Search, Square, Users, X } from "lucide-react";
import type { InternUser } from "@/types/internship";

interface InternMultiPickerProps {
  students: InternUser[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  maxHeightClass?: string;
  title?: string;
  alreadyAssignedIds?: string[];
}

export function InternMultiPicker({
  students,
  selectedIds,
  onChange,
  maxHeightClass = "max-h-72",
  title = "Select Interns",
  alreadyAssignedIds = [],
}: InternMultiPickerProps) {
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("ALL");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [onlyActive, setOnlyActive] = useState(true);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const assignedSet = useMemo(() => new Set(alreadyAssignedIds), [alreadyAssignedIds]);

  const batches = useMemo(
    () =>
      Array.from(new Set(students.map((s) => s.batch).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [students]
  );

  const tracks = useMemo(
    () =>
      Array.from(new Set(students.map((s) => s.track).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [students]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (onlyActive && !s.is_active) return false;
      if (batchFilter !== "ALL" && s.batch !== batchFilter) return false;
      if (trackFilter !== "ALL" && s.track !== trackFilter) return false;
      if (!q) return true;
      return (
        s.full_name.toLowerCase().includes(q) ||
        s.username.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.batch.toLowerCase().includes(q) ||
        s.track.toLowerCase().includes(q)
      );
    });
  }, [students, onlyActive, batchFilter, trackFilter, search]);

  const selectAllFiltered = () => {
    const next = new Set(selectedIds);
    for (const s of filtered) {
      next.add(s.id);
    }
    onChange(Array.from(next));
  };

  const deselectFiltered = () => {
    const drop = new Set(filtered.map((s) => s.id));
    onChange(selectedIds.filter((id) => !drop.has(id)));
  };

  const toggleOne = (id: string) => {
    if (selectedSet.has(id)) {
      onChange(selectedIds.filter((x) => x !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const filteredSelectedCount = filtered.filter((s) => selectedSet.has(s.id)).length;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <Users className="w-4 h-4 text-[#6D28D9]" />
          <span>{title}</span>
          <span className="px-2 py-0.5 rounded-full bg-[#6D28D9] text-white text-[11px]">
            {selectedIds.length} selected
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={selectAllFiltered}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-violet-50 hover:border-violet-300 text-[11px] font-semibold text-slate-800 cursor-pointer disabled:opacity-45"
          >
            <CheckSquare className="w-3.5 h-3.5 text-[#6D28D9]" />
            <span>Select Filtered ({filtered.length})</span>
          </button>
          {filteredSelectedCount > 0 && (
            <button
              type="button"
              onClick={deselectFiltered}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Deselect Filtered</span>
            </button>
          )}
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Search + Batch + Track Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <div className="sm:col-span-5 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, @username, email..."
            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500/30"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
          >
            <option value="ALL">All Batches ({batches.length})</option>
            {batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
          >
            <option value="ALL">All Tracks ({tracks.length})</option>
            {tracks.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <label className="sm:col-span-1 flex items-center justify-end gap-1 text-[11px] font-semibold text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyActive}
            onChange={(e) => setOnlyActive(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Active</span>
        </label>
      </div>

      {/* Quick Batch Selection Chips (Great for 100+ Interns) */}
      {batches.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500">Quick Batch:</span>
          {batches.map((b) => {
            const batchInterns = students.filter((s) => s.batch === b && (!onlyActive || s.is_active));
            const allPicked =
              batchInterns.length > 0 && batchInterns.every((s) => selectedSet.has(s.id));
            return (
              <button
                key={b}
                type="button"
                onClick={() => {
                  const next = new Set(selectedIds);
                  if (allPicked) {
                    batchInterns.forEach((s) => next.delete(s.id));
                  } else {
                    batchInterns.forEach((s) => next.add(s.id));
                  }
                  onChange(Array.from(next));
                }}
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                  allPicked
                    ? "bg-[#6D28D9] text-white border-[#6D28D9]"
                    : "bg-white text-slate-700 border-slate-300 hover:border-violet-400"
                }`}
              >
                {b} ({batchInterns.length})
              </button>
            );
          })}
        </div>
      )}

      {/* Scrollable Checklist Grid */}
      <div className={`${maxHeightClass} overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100`}>
        {filtered.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500">
            No interns match the current filter.
          </div>
        ) : (
          filtered.map((s) => {
            const checked = selectedSet.has(s.id);
            const alreadyAssigned = assignedSet.has(s.id);
            return (
              <label
                key={s.id}
                className={`flex items-center justify-between gap-3 px-3 py-2 text-xs cursor-pointer transition-colors ${
                  checked ? "bg-violet-50/70" : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOne(s.id)}
                    className="rounded border-slate-300 text-[#6D28D9] focus:ring-violet-500"
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">
                      {s.full_name}{" "}
                      <span className="font-normal text-slate-500">@{s.username}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {s.track} · {s.batch}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {alreadyAssigned && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold">
                      Assigned
                    </span>
                  )}
                  {!s.is_active && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-semibold">
                      Disabled
                    </span>
                  )}
                </div>
              </label>
            );
          })
        )}
      </div>
    </div>
  );
}
