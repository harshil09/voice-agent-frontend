"use client";

import { useEffect, useRef } from "react";
import type { CallSummary, ToolEvent } from "@/lib/types";
import { ToolCallPanel } from "@/components/ToolCallPanel";
import { SummaryModal } from "@/components/SummaryModal";

type SessionViewProps = {
  toolEvents: ToolEvent[];
  summary: CallSummary | null;
  avatarVideoEl: HTMLVideoElement | null;
  agentState: string;
  statusMessage?: string | null;
  onEnd: () => void;
  onDismissSummary: () => void;
};

export function SessionView({
  toolEvents,
  summary,
  avatarVideoEl,
  agentState,
  statusMessage,
  onEnd,
  onDismissSummary,
}: SessionViewProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !avatarVideoEl) return;
    stage.innerHTML = "";
    stage.appendChild(avatarVideoEl);
    return () => {
      avatarVideoEl.remove();
    };
  }, [avatarVideoEl]);

  const stateLabel =
    agentState === "speaking"
      ? "Speaking"
      : agentState === "listening"
        ? "Listening"
        : agentState === "thinking"
          ? "Thinking"
          : "Connected";

  return (
    <main className="relative min-h-screen">
      {/* Full-bleed avatar plane */}
      <div className="absolute inset-0 bg-[var(--ink)]">
        <div
          ref={stageRef}
          className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
        />
        {!avatarVideoEl ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0f524c] via-[#14363a] to-[#1a1f24]">
            <div className="text-center text-white/80">
              <div
                className="mx-auto mb-4 h-24 w-24 rounded-full"
                style={{
                  background:
                    "linear-gradient(120deg, #1a7a72, #c45c3e, #1a7a72)",
                  backgroundSize: "200% 200%",
                  animation: "shimmer 3s linear infinite",
                }}
              />
              <p className="text-sm tracking-wide">Summoning Aura…</p>
            </div>
          </div>
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="flex items-start justify-between px-5 pt-5 md:px-8">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-white/70 uppercase">
              Meridian Clinic
            </p>
            <h1
              className="mt-1 text-3xl text-white md:text-4xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Aura
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/90 backdrop-blur">
              {stateLabel}
            </span>
            <button
              type="button"
              onClick={onEnd}
              className="rounded-full bg-[var(--coral)] px-4 py-2 text-sm font-medium text-white transition hover:brightness-110"
            >
              End call
            </button>
          </div>
        </header>

        <div className="mt-auto flex flex-col gap-4 p-5 md:flex-row md:items-end md:justify-between md:p-8">
          <p className="max-w-md text-sm text-white/75">
            {statusMessage
              ? statusMessage
              : "Speak naturally — Aura can book, retrieve, change, or cancel appointments. Tool activity appears on the right."}
          </p>
          <ToolCallPanel events={toolEvents} />
        </div>
      </div>

      {summary ? (
        <SummaryModal summary={summary} onClose={onDismissSummary} />
      ) : null}
    </main>
  );
}
