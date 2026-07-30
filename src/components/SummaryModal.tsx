"use client";

import type { CallSummary } from "@/lib/types";

type SummaryModalProps = {
  summary: CallSummary;
  onClose: () => void;
};

function formatWhen(iso?: string) {
  if (!iso) return "Just now";
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function formatSlot(iso: unknown) {
  if (typeof iso !== "string") return String(iso ?? "Scheduled slot");
  try {
    return new Date(iso).toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function SummaryModal({ summary, onClose }: SummaryModalProps) {
  const prefs = summary.preferences || {};
  const bookings = summary.booked_appointments || [];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-labelledby="summary-title"
        className="animate-rise max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[var(--foam)] p-6 shadow-2xl md:p-8"
      >
        <p className="text-xs font-medium tracking-[0.2em] text-[var(--teal)] uppercase">
          Call summary
        </p>
        <h2
          id="summary-title"
          className="mt-2 text-3xl text-[var(--ink)]"
          style={{ fontFamily: "var(--font-display), Georgia, serif" }}
        >
          Conversation wrap-up
        </h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          {formatWhen(summary.created_at)}
          {summary.name || summary.contact_number
            ? ` · ${summary.name ?? ""}${summary.name && summary.contact_number ? " · " : ""}${summary.contact_number ?? ""}`
            : null}
        </p>

        <section className="mt-6">
          <h3 className="text-sm font-semibold text-[var(--ink)]">Discussion</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-soft)]">
            {summary.summary}
          </p>
        </section>

        <section className="mt-6">
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            Appointments
          </h3>
          {bookings.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--ink-soft)]">
              No appointments booked in this call.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {bookings.map((appt, i) => (
                <li
                  key={String(appt.id ?? i)}
                  className="rounded-xl border border-[var(--line)] bg-white/70 px-3 py-2 text-sm text-[var(--ink)]"
                >
                  <div className="font-medium">
                    {formatSlot(appt.slot_start)}
                  </div>
                  <div className="text-[var(--ink-soft)]">
                    Status: {String(appt.status ?? "booked")}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6">
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            Preferences mentioned
          </h3>
          {Object.keys(prefs).length === 0 ? (
            <p className="mt-2 text-sm text-[var(--ink-soft)]">
              None recorded.
            </p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm text-[var(--ink-soft)]">
              {Object.entries(prefs).map(([key, value]) => (
                <li key={key}>
                  <span className="font-medium text-[var(--ink)]">{key}:</span>{" "}
                  {typeof value === "string" ? value : JSON.stringify(value)}
                </li>
              ))}
            </ul>
          )}
        </section>

        <button
          type="button"
          onClick={onClose}
          className="mt-8 w-full rounded-full bg-[var(--teal)] py-3 text-sm font-medium text-white transition hover:bg-[var(--teal-deep)]"
        >
          Close and disconnect
        </button>
      </div>
    </div>
  );
}
