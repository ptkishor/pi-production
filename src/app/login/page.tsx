"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginForm() {
  const r = useRouter();
  const sp = useSearchParams();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: f.get("email"),
      password: f.get("password"),
      redirect: false,
    });
    setBusy(false);
    if (res?.error) {
      return setErr("Incorrect email or password.");
    }
    const rawCallback = sp.get("callbackUrl") ?? "/portal";
    const safeCallback =
      rawCallback.startsWith("/") && !rawCallback.startsWith("//")
        ? rawCallback
        : "/portal";
    r.push(safeCallback);
    r.refresh();
  }

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-md rounded-[34px] border border-brown/15 bg-ivory p-9 shadow-2xl"
    >
      <div className="font-serif text-6xl text-burgundy">π</div>
      <h1 className="mt-2 font-serif text-4xl">Sign in</h1>
      <p className="mt-1 text-sm text-muted">
        Owner dashboard and client gallery access.
      </p>
      <label className="label mt-6 block">Email</label>
      <input name="email" type="email" required className="input" />
      <label className="label mt-4 block">Password</label>
      <input name="password" type="password" required className="input" />
      {err && <p className="mt-3 text-sm text-burgundy">{err}</p>}
      <button disabled={busy} className="btn btn-primary mt-6 w-full">
        {busy ? "Signing in…" : "Continue"}
      </button>
    </form>
  );
}

export default function Login() {
  return (
    <main className="grid min-h-screen place-items-center bg-beige px-5">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-[34px] border border-brown/15 bg-ivory p-9 shadow-2xl">
            <div className="font-serif text-6xl text-burgundy">π</div>
            <p className="mt-2 text-sm text-muted">Loading…</p>
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}
