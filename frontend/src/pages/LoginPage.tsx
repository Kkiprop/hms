import { useState } from "react";

import { useAuth } from "@/features/auth/useAuth";

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@hospital.org");
  const [password, setPassword] = useState("Admin1234");

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="panel grid max-w-5xl gap-10 overflow-hidden p-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] bg-ink p-8 text-white">
          <p className="text-sm uppercase tracking-[0.35em] text-white/60">Hospital Management System</p>
          <h1 className="mt-6 font-display text-5xl leading-tight">Secure care operations for wards, labs, pharmacy, and billing.</h1>
          <p className="mt-6 max-w-xl text-white/72">Designed for real hospital workflows, including low-resource settings where queue visibility, reliable records, and clean role separation matter.</p>
        </div>
        <form className="flex flex-col justify-center gap-4" onSubmit={(event) => {
          event.preventDefault();
          login(email, password);
        }}>
          <div>
            <label className="label" htmlFor="login-email">Email</label>
            <input id="login-email" className="field" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@hospital.org" />
          </div>
          <div>
            <label className="label" htmlFor="login-password">Password</label>
            <input id="login-password" className="field" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          </div>
          <button className="rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white" type="submit">
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
