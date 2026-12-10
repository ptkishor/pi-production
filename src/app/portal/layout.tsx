import Link from "next/link";

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-beige">
      <header className="border-b border-brown/15 bg-ivory px-5 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="font-serif text-3xl text-burgundy">
            π <span className="text-sm tracking-widest text-brown">PI PRODUCTIONS</span>
          </Link>
          <Link
            href="/api/auth/signout"
            className="text-xs font-bold uppercase tracking-wider text-muted"
          >
            Sign out
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
    </div>
  );
}
