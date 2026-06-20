import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/admin");

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="eyebrow inline-block mb-10 hover:text-foreground transition"
        >
          ← Back to Travels
        </Link>
        <h1 className="font-serif text-4xl tracking-tight">
          Welcome <em className="text-accent not-italic">back</em>.
        </h1>
        <p className="mt-3 text-[15px] text-muted leading-relaxed">
          Enter your email and we&rsquo;ll send a sign-in link.
        </p>

        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
