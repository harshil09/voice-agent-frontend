"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Room,
  RoomEvent,
  Track,
  ConnectionState,
  type RemoteTrack,
  type RemoteTrackPublication,
  type RemoteParticipant,
} from "livekit-client";
import type { CallSummary, ConnectionDetails, ToolEvent } from "@/lib/types";
import { WelcomeView } from "@/components/WelcomeView";
import { SessionView } from "@/components/SessionView";

const AGENT_WAIT_MS = 45_000;

export function VoiceApp() {
  const [room, setRoom] = useState<Room | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toolEvents, setToolEvents] = useState<ToolEvent[]>([]);
  const [summary, setSummary] = useState<CallSummary | null>(null);
  const [avatarVideoEl, setAvatarVideoEl] = useState<HTMLVideoElement | null>(
    null,
  );
  const [agentState, setAgentState] = useState<string>("idle");
  const agentWaitRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gotRemoteMediaRef = useRef(false);

  const clearAgentWait = useCallback(() => {
    if (agentWaitRef.current) {
      clearTimeout(agentWaitRef.current);
      agentWaitRef.current = null;
    }
  }, []);

  const attachAvatarTrack = useCallback(
    (
      track: RemoteTrack,
      _publication: RemoteTrackPublication,
      participant: RemoteParticipant,
    ) => {
      if (track.kind !== Track.Kind.Video) return;
      const id = participant.identity.toLowerCase();
      const name = (participant.name ?? "").toLowerCase();
      const isAvatar =
        id.includes("bey") ||
        name.includes("bey") ||
        id.includes("avatar") ||
        name.includes("avatar");
      if (!isAvatar && gotRemoteMediaRef.current) return;

      const el = document.createElement("video");
      el.autoplay = true;
      el.playsInline = true;
      el.muted = true;
      el.style.width = "100%";
      el.style.height = "100%";
      el.style.objectFit = "cover";
      track.attach(el);
      gotRemoteMediaRef.current = true;
      setAvatarVideoEl(el);
      clearAgentWait();
      setStatusMessage(null);
    },
    [clearAgentWait],
  );

  const disconnect = useCallback(async () => {
    clearAgentWait();
    if (room) {
      await room.disconnect();
    }
    setRoom(null);
    setAvatarVideoEl(null);
    setAgentState("idle");
    setStatusMessage(null);
    gotRemoteMediaRef.current = false;
  }, [room, clearAgentWait]);

  const startCall = useCallback(async () => {
    setConnecting(true);
    setError(null);
    setStatusMessage("Requesting session token…");
    setToolEvents([]);
    setSummary(null);
    gotRemoteMediaRef.current = false;

    let nextRoom: Room | null = null;

    try {
      const res = await fetch("/api/token", { method: "POST" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to create session token");
      }
      const details = (await res.json()) as ConnectionDetails;

      nextRoom = new Room({
        adaptiveStream: true,
        dynacast: true,
      });

      nextRoom.on(
        RoomEvent.TrackSubscribed,
        (track, publication, participant) => {
          if (track.kind === Track.Kind.Video) {
            attachAvatarTrack(track, publication, participant);
          }
          if (track.kind === Track.Kind.Audio) {
            const audioEl = track.attach();
            audioEl.autoplay = true;
            audioEl.setAttribute("playsinline", "true");
            document.body.appendChild(audioEl);
            void audioEl.play().catch(() => {
              // Autoplay may still need the prior mic-enable gesture
            });
            gotRemoteMediaRef.current = true;
            clearAgentWait();
            setStatusMessage(null);
          }
        },
      );

      nextRoom.on(RoomEvent.DataReceived, (payload, _participant, _kind, topic) => {
        try {
          const text = new TextDecoder().decode(payload);
          const data = JSON.parse(text);
          if (topic === "call_summary" || (data.summary && !data.status)) {
            setSummary(data as CallSummary);
            return;
          }
          if (
            topic === "tool_event" ||
            (typeof data.name === "string" && typeof data.status === "string")
          ) {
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
          // ignore malformed packets
        }
      });

      nextRoom.on(RoomEvent.Disconnected, () => {
        clearAgentWait();
        setRoom(null);
        setAvatarVideoEl(null);
        setStatusMessage(null);
      });

      nextRoom.on(RoomEvent.ConnectionStateChanged, (state) => {
        if (state === ConnectionState.Connecting) {
          setStatusMessage("Connecting to LiveKit…");
        } else if (state === ConnectionState.Connected) {
          setStatusMessage("Connected — waiting for Aura / avatar…");
        }
      });

      nextRoom.on(
        RoomEvent.ParticipantAttributesChanged,
        (_changed, participant) => {
          const state = participant.attributes?.["lk.agent.state"];
          if (state) setAgentState(state);
        },
      );

      nextRoom.on(RoomEvent.ParticipantConnected, (participant) => {
        setStatusMessage(`Participant joined: ${participant.identity}`);
      });

      setStatusMessage("Joining LiveKit room…");
      await nextRoom.connect(details.serverUrl, details.participantToken);
      // Enable mic immediately so Deepgram gets audio frames (avoids NET-0001 idle close)
      setStatusMessage("Enabling microphone…");
      await nextRoom.localParticipant.setMicrophoneEnabled(true);

      setRoom(nextRoom);
      setStatusMessage("Waiting for agent and avatar to join…");

      clearAgentWait();
      agentWaitRef.current = setTimeout(() => {
        if (!gotRemoteMediaRef.current) {
          setError(
            "Timed out waiting for Aura/avatar. Check the Python agent is running. If agent logs show signal/validate timeouts, LiveKit Cloud connectivity is failing.",
          );
          void nextRoom?.disconnect();
          setRoom(null);
          setStatusMessage(null);
        }
      }, AGENT_WAIT_MS);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not start call";
      setError(
        /timeout/i.test(message)
          ? `${message} — LiveKit Cloud signal timed out. Check network, VPN, or firewall.`
          : message,
      );
      setStatusMessage(null);
      if (nextRoom) {
        void nextRoom.disconnect();
      }
    } finally {
      setConnecting(false);
    }
  }, [attachAvatarTrack, clearAgentWait]);

  useEffect(() => {
    return () => {
      clearAgentWait();
      void room?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!room) {
    return (
      <WelcomeView
        onStart={startCall}
        connecting={connecting}
        error={error}
        statusMessage={statusMessage}
      />
    );
  }

  return (
    <SessionView
      toolEvents={toolEvents}
      summary={summary}
      avatarVideoEl={avatarVideoEl}
      agentState={agentState}
      statusMessage={statusMessage}
      onEnd={disconnect}
      onDismissSummary={() => {
        setSummary(null);
        void disconnect();
      }}
    />
  );
}
