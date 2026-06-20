import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border/60 bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/admin"
              className="font-serif text-xl tracking-tight hover:text-accent transition"
            >
              Travels <span className="text-muted text-sm">/ admin</span>
            </Link>
            <nav className="hidden sm:flex items-center gap-5 text-sm text-muted">
              <Link href="/admin" className="hover:text-foreground transition">
                Trips
              </Link>
              <Link href="/" className="hover:text-foreground transition">
                View site ↗
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-sm text-muted">
              {user.email}
            </span>
            <form action="/admin/signout" method="post">
              <button
                type="submit"
                className="text-sm text-muted hover:text-foreground transition"
              >
                Sign out
              </button>
            </form>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
