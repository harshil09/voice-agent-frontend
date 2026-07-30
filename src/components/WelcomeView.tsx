"use client";

type WelcomeViewProps = {
  onStart: () => void;
  connecting: boolean;
  error: string | null;
  statusMessage?: string | null;
};

export function WelcomeView({
  onStart,
  connecting,
  error,
  statusMessage,
}: WelcomeViewProps) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%231a7a72' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        }}
      />

      <section className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16 md:px-10">
        <p className="animate-rise text-sm font-medium tracking-[0.22em] text-[var(--teal)] uppercase">
          Meridian Clinic
        </p>
        <h1
          className="animate-rise mt-4 max-w-3xl text-5xl leading-[1.05] text-[var(--ink)] md:text-7xl"
          style={{ fontFamily: "var(--font-display), Georgia, serif" }}
        >
          Aura
        </h1>
        <p className="animate-rise-delay mt-5 max-w-xl text-lg leading-relaxed text-[var(--ink-soft)] md:text-xl">
          Your voice receptionist for booking, checking, and changing clinic
          appointments — face to face, in real time.
        </p>

        <div className="animate-rise-delay mt-10 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onStart}
            disabled={connecting}
            className="pulse-ring relative rounded-full bg-[var(--teal)] px-8 py-3.5 text-base font-medium text-white transition hover:bg-[var(--teal-deep)] disabled:cursor-wait disabled:opacity-70"
          >
            {connecting ? "Connecting…" : "Start conversation"}
          </button>
          <span className="text-sm text-[var(--ink-soft)]">
            Microphone access required
          </span>
        </div>

        {statusMessage && !error ? (
          <p className="mt-6 max-w-lg text-sm text-[var(--ink-soft)]">
            {statusMessage}
          </p>
        ) : null}

        {error ? (
          <p className="mt-6 max-w-lg text-sm text-[var(--coral)]" role="alert">
            {error}
          </p>
        ) : null}
      </section>
    </main>
  );
}
