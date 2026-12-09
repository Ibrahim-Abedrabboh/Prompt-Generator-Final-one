import { useState } from "react";
import { useLocation } from "wouter";
import { authClient } from "../lib/auth";

type AuthMode = "signin" | "signup";

export default function AuthPage() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handle = async () => {
    if (!email || !password) return;
    setLoading(true); setError("");
    try {
      if (mode === "signup") {
        const res = await authClient.signUp.email({ name: name || email.split("@")[0], email, password });
        if (res.error) throw new Error(res.error.message || "Sign up failed");
      } else {
        const res = await authClient.signIn.email({ email, password });
        if (res.error) throw new Error(res.error.message || "Sign in failed");
      }
      navigate("/app");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0c0a08" }}>
      <div className="flex justify-center pt-10 pb-6">
        <a href="/" className="text-2xl" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, textDecoration: "none" }}>
          <span className="gradient-text">Mega</span><span style={{ color: "#f5efe6" }}>Prompt</span>
        </a>
      </div>

      <div className="flex-1 flex items-start justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <div className="flex p-1 rounded-2xl mb-6" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(212,160,83,0.15)" }}>
            {(["signin", "signup"] as AuthMode[]).map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200" style={mode === m ? { background: "rgba(212,160,83,0.2)", color: "#d4a053", border: "1px solid rgba(212,160,83,0.4)" } : { color: "#a89880" }}>
                {m === "signin" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          <div className="rounded-2xl p-6" style={{ background: "#16110c", border: "1px solid rgba(212,160,83,0.12)" }}>
            {mode === "signup" && (
              <div className="mb-4">
                <label className="text-xs mb-1.5 block" style={{ color: "#a89880" }}>Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="glow-input w-full px-4 py-3 rounded-xl text-sm" />
              </div>
            )}
            <div className="mb-4">
              <label className="text-xs mb-1.5 block" style={{ color: "#a89880" }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="glow-input w-full px-4 py-3 rounded-xl text-sm" />
            </div>
            <div className="mb-4">
              <label className="text-xs mb-1.5 block" style={{ color: "#a89880" }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="glow-input w-full px-4 py-3 rounded-xl text-sm" onKeyDown={e => e.key === "Enter" && handle()} />
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl text-sm" style={{ background: "rgba(196,92,74,0.1)", border: "1px solid rgba(196,92,74,0.3)", color: "#f5a89a" }}>
                ⚠ {error}
              </div>
            )}

            <button className="btn-gradient w-full mt-6 py-3.5 rounded-xl text-sm font-semibold" onClick={handle} disabled={loading || !email || !password}>
              {loading ? <span>{mode === "signup" ? "Creating account..." : "Signing in..."}</span> : mode === "signup" ? "Create Free Account →" : "Sign In →"}
            </button>

            <div className="mt-4">
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px" style={{ background: "rgba(212,160,83,0.1)" }} />
                <span className="text-xs" style={{ color: "#a89880" }}>or</span>
                <div className="flex-1 h-px" style={{ background: "rgba(212,160,83,0.1)" }} />
              </div>
              <button disabled className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 cursor-not-allowed" style={{ background: "rgba(212,160,83,0.05)", border: "1px solid rgba(212,160,83,0.15)", color: "#a89880" }}>
                <span>📱</span>
                Continue with WhatsApp
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "#6b5e50", fontSize: "10px" }}>Coming soon</span>
              </button>
            </div>

            {mode === "signup" && (
              <p className="text-xs text-center mt-5" style={{ color: "#a89880" }}>
                By signing up, you agree to our Terms of Service.<br />
                You get 1 free prompt. Upgrade anytime to generate more.
              </p>
            )}
          </div>

          <p className="text-center text-sm mt-5" style={{ color: "#a89880" }}>
            {mode === "signin" ? "No account? " : "Already have one? "}
            <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); }} className="underline" style={{ color: "#d4a053", background: "none", border: "none", cursor: "pointer" }}>
              {mode === "signin" ? "Create one free →" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
