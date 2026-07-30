import { AccessToken } from "livekit-server-sdk";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";

export async function POST() {
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const livekitUrl = process.env.LIVEKIT_URL;

  if (!apiKey || !apiSecret || !livekitUrl) {
    return NextResponse.json(
      { error: "LiveKit server credentials are not configured" },
      { status: 500 },
    );
  }

  const roomName = `appt-${randomUUID().slice(0, 8)}`;
  const identity = `caller-${randomUUID().slice(0, 8)}`;

  const token = new AccessToken(apiKey, apiSecret, {
    identity,
    name: "Caller",
    ttl: "2h",
  });

  token.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  const participantToken = await token.toJwt();

  return NextResponse.json({
    serverUrl: livekitUrl,
    roomName,
    participantToken,
    participantName: "Caller",
  });
}
