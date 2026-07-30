"use client";

import { useCallback, useState } from "react";
import type { Room } from "livekit-client";
import { RoomEvent } from "livekit-client";
import type { CallSummary, ToolEvent } from "@/lib/types";

/**
 * Helpers to subscribe to agent tool_event / call_summary data packets.
 */
export function useToolEvents() {
  const [toolEvents, setToolEvents] = useState<ToolEvent[]>([]);
  const [summary, setSummary] = useState<CallSummary | null>(null);

  const reset = useCallback(() => {
    setToolEvents([]);
    setSummary(null);
  }, []);

  const attach = useCallback((nextRoom: Room) => {
    const onData = (
      payload: Uint8Array,
      _participant: unknown,
      _kind: unknown,
      topic?: string,
    ) => {
      try {
        const data = JSON.parse(new TextDecoder().decode(payload));
        if (topic === "call_summary") {
          setSummary(data as CallSummary);
          return;
        }
        if (topic === "tool_event" || (data.name && data.status)) {
          const event = data as ToolEvent;
          setToolEvents((prev) => {
            const idx = prev.findIndex((e) => e.id === event.id);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = { ...copy[idx], ...event };
              return copy.slice(-8);
            }
            return [...prev, event].slice(-8);
          });
        }
      } catch {
        // ignore
      }
    };

    nextRoom.on(RoomEvent.DataReceived, onData);
    return () => {
      nextRoom.off(RoomEvent.DataReceived, onData);
    };
  }, []);

  return { toolEvents, summary, setSummary, reset, attach };
}
