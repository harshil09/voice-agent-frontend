export type ToolEventStatus = "running" | "success" | "error";

export type ToolEvent = {
  id: string;
  name: string;
  status: ToolEventStatus;
  args?: Record<string, unknown>;
  result?: unknown;
  timestamp?: string;
};

export type CallSummary = {
  summary: string;
  booked_appointments: Array<Record<string, unknown>>;
  preferences: Record<string, unknown>;
  contact_number?: string | null;
  name?: string | null;
  created_at?: string;
};

export type ConnectionDetails = {
  serverUrl: string;
  roomName: string;
  participantToken: string;
  participantName: string;
};

export const TOOL_LABELS: Record<string, string> = {
  identify_user: "Identify user",
  fetch_slots: "Fetch slots",
  book_appointment: "Book appointment",
  retrieve_appointments: "Retrieve appointments",
  cancel_appointment: "Cancel appointment",
  modify_appointment: "Modify appointment",
  end_conversation: "End conversation",
};
