import Link from "next/link";

export const metadata = {
  title: "Privacy Policy — Beyond The Limits",
};

export default function PrivacyPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 space-y-6 text-foreground">
      <div className="space-y-2">
        <Link href="/login" className="text-xs font-semibold text-brand hover:underline">
          ← Back to Beyond The Limits
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-xs text-muted-foreground">Last updated: December 27, 2026</p>
      </div>

      <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        <h2 className="text-base font-bold text-foreground">1. Data We Collect</h2>
        <p>
          We store account information you provide (name, email, hashed password), workspace
          content you create (tasks, documents, products, calendar events, files), and security
          audit logs scoped strictly to your organization.
        </p>

        <h2 className="text-base font-bold text-foreground">2. Security &amp; Encryption</h2>
        <p>
          Passwords are hashed using scrypt, sessions use HttpOnly HS256 JWT cookies with
          rotating SHA-256 hashed refresh tokens, and developer API keys are stored solely as
          SHA-256 hashes.
        </p>

        <h2 className="text-base font-bold text-foreground">3. Your Rights (Export &amp; Deletion)</h2>
        <p>
          You may request a full JSON export of your organization data or permanent account
          deletion at any time from Settings or by contacting support.
        </p>
      </section>
    </main>
  );
}
