import Link from "next/link";

export const metadata = {
  title: "Terms of Service — Beyond The Limits",
};

export default function TermsPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 space-y-6 text-foreground">
      <div className="space-y-2">
        <Link href="/login" className="text-xs font-semibold text-brand hover:underline">
          ← Back to Beyond The Limits
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
        <p className="text-xs text-muted-foreground">Last updated: December 27, 2026</p>
      </div>

      <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        <h2 className="text-base font-bold text-foreground">1. Acceptance of Terms</h2>
        <p>
          By creating an account or using Beyond The Limits (BTL), you agree to abide by these
          terms and keep your credentials and API keys confidential.
        </p>

        <h2 className="text-base font-bold text-foreground">2. Acceptable Use</h2>
        <p>
          You may not use the platform to store unlawful content, abuse API rate limits, or
          attempt unauthorized access to other organizations&apos; data.
        </p>

        <h2 className="text-base font-bold text-foreground">3. Availability &amp; Liability</h2>
        <p>
          Services are provided &ldquo;as is&rdquo; during beta. We maintain automated backups
          and best-effort uptime for all active workspaces.
        </p>
      </section>
    </main>
  );
}
