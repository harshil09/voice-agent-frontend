"use client";

import { TOOL_LABELS, type ToolEvent } from "@/lib/types";

type ToolCallPanelProps = {
  events: ToolEvent[];
};

function statusColor(status: ToolEvent["status"]) {
  if (status === "running") return "bg-amber-400";
  if (status === "success") return "bg-emerald-400";
  return "bg-rose-400";
}

export function ToolCallPanel({ events }: ToolCallPanelProps) {
  if (events.length === 0) {
    return (
      <aside className="w-full max-w-sm rounded-2xl border border-white/15 bg-black/35 p-4 text-white backdrop-blur-md md:w-80">
        <p className="text-xs tracking-[0.18em] text-white/55 uppercase">
          Tool activity
        </p>
        <p className="mt-3 text-sm text-white/65">
          Waiting for Aura to use a tool…
        </p>
      </aside>
    );
  }

  return (
    <aside className="w-full max-w-sm space-y-2 md:w-80">
      <p className="px-1 text-xs tracking-[0.18em] text-white/55 uppercase">
        Tool activity
      </p>
      <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {[...events].reverse().map((event) => (
          <li
            key={`${event.id}-${event.status}`}
            className="tool-enter rounded-2xl border border-white/15 bg-black/40 p-3 text-white backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">
                {TOOL_LABELS[event.name] ?? event.name}
              </span>
              <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-white/70">
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${statusColor(event.status)}`}
                />
                {event.status}
              </span>
            </div>
            {event.args && Object.keys(event.args).length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.entries(event.args)
                  .filter(([, v]) => v != null && v !== "")
                  .slice(0, 4)
                  .map(([key, value]) => (
                    <span
                      key={key}
                      className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-white/80"
                    >
                      {key}: {String(value).slice(0, 28)}
                    </span>
                  ))}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </aside>
  );
}
