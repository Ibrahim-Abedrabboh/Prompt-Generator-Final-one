import { useLocation } from "wouter";
import { authClient } from "../lib/auth";

export default function Landing() {
  const [, navigate] = useLocation();
  const { data: session } = authClient.useSession();
  const isLoggedIn = !!session?.user;

  const goToApp = () => navigate(isLoggedIn ? "/app" : "/auth");

  return (
    <div className="min-h-screen" style={{ background: "#1c1612", color: "#f5efe6" }}>
      {/* NAV */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
          <span className="text-2xl">🔥</span>
          <span className="text-xl font-semibold" style={{ fontFamily: "'Syne', sans-serif" }}>MegaPrompt</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm" style={{ color: "#a89888" }}>
          <span className="cursor-pointer hover:text-[#f5efe6]">Product ▾</span>
          <span className="cursor-pointer hover:text-[#f5efe6]">Use Cases ▾</span>
          <a href="/pricing" className="hover:text-[#f5efe6]">Pricing</a>
          <span className="cursor-pointer hover:text-[#f5efe6]">Resources ▾</span>
          <span className="cursor-pointer hover:text-[#f5efe6]">Company ▾</span>
        </div>
        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <button onClick={() => navigate("/app")} className="px-5 py-2.5 rounded-lg text-sm font-semibold" style={{ background: "#c17a5c", color: "#1c1612" }}>
              Open App →
            </button>
          ) : (
            <>
              <button onClick={() => navigate("/auth")} className="text-sm" style={{ color: "#a89888" }}>Log in</button>
              <button onClick={() => navigate("/auth")} className="px-5 py-2.5 rounded-lg text-sm font-semibold" style={{ background: "#c17a5c", color: "#1c1612" }}>
                Start Free Trial →
              </button>
            </>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-8 pt-16 pb-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs mb-8" style={{ background: "rgba(193,122,92,0.1)", border: "1px solid rgba(193,122,92,0.25)", color: "#c17a5c" }}>
              ✦ AI prompt engineering, refined
            </div>
            <h1 className="text-5xl md:text-6xl leading-[1.05] mb-6" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>
              The Prompt Platform<br />
              Built for <span style={{ color: "#c17a5c" }}>Depth</span>
            </h1>
            <p className="text-lg leading-relaxed mb-8" style={{ color: "#a89888", maxWidth: "480px" }}>
              MegaPrompt helps teams and creators craft, test, and manage powerful prompts—so your AI output goes from generic to exceptional.
            </p>
            <div className="flex items-center gap-4 flex-wrap">
              <button onClick={goToApp} className="px-6 py-3.5 rounded-lg font-semibold" style={{ background: "#c17a5c", color: "#1c1612" }}>
                Start Free Trial →
              </button>
              <button className="flex items-center gap-2 text-sm" style={{ color: "#a89888" }}>
                View Use Cases <span>↗</span>
              </button>
            </div>
            <div className="flex items-center gap-6 mt-8 text-xs" style={{ color: "#8a9a6b" }}>
              <span>🛡 No credit card required</span>
              <span>⏱ 14-day free trial</span>
              <span>↩ Cancel anytime</span>
            </div>
          </div>

          {/* Right — Prompt Builder */}
          <div className="rounded-2xl p-6" style={{ background: "#261e18", border: "1px solid rgba(193,122,92,0.15)" }}>
            <div className="flex items-center gap-2 mb-4">
              <span style={{ color: "#c17a5c" }}>✦</span>
              <span className="font-semibold">Prompt Builder</span>
            </div>
            <div className="rounded-xl p-4 mb-4 text-sm leading-relaxed" style={{ background: "#1c1612", border: "1px solid rgba(255,255,255,0.06)", color: "#d4d4d4" }}>
              Act as a senior strategy consultant. Analyze the following business and market context, then deliver a concise strategic recommendation with clear next steps.
            </div>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5" style={{ background: "#1c1612", border: "1px solid rgba(255,255,255,0.06)" }}>
              <span style={{ color: "#c17a5c" }}>|</span>
              <span className="text-sm" style={{ color: "#a89888" }}>Focus on</span>
              <span className="ml-auto text-xs px-2 py-1 rounded" style={{ color: "#c17a5c" }}>Typing...</span>
              <span className="text-xs px-3 py-1.5 rounded-lg" style={{ background: "#2e241c", color: "#a89888" }}>GPT-4o ▾</span>
            </div>
            <div className="text-sm font-medium mb-2">Output Preview</div>
            <div className="rounded-xl p-4 text-sm leading-relaxed" style={{ background: "#1c1612", border: "1px solid rgba(255,255,255,0.06)", color: "#d4d4d4" }}>
              Based on the context, the strongest strategic lever is product-led differentiation. Prioritize accelerating the core platform roadmap and targeting mid-market enterprises with a tailored value proposition.
              <div className="mt-2">Next steps: 1) Validate with 3–5 customer interviews<br />2) Refine positioning<br />3) Build MVP roadmap</div>
              <div className="flex justify-end mt-3">
                <button className="text-xs px-3 py-1.5 rounded-lg" style={{ border: "1px solid rgba(255,255,255,0.1)", color: "#a89888" }}>Copy</button>
              </div>
            </div>
            <div className="flex justify-between mt-4 text-xs" style={{ color: "#a89888" }}>
              <span>Tokens: ~412</span>
              <span>Est. cost: $0.006</span>
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED BY */}
      <section className="max-w-7xl mx-auto px-8 py-12" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-center text-xs tracking-widest mb-8" style={{ color: "#a89888" }}>TRUSTED BY FORWARD THINKERS AT</div>
        <div className="flex items-center justify-center gap-12 flex-wrap text-sm" style={{ color: "#a89888" }}>
          <span>🍃 Northwind</span>
          <span>◈ Layers</span>
          <span>◎ Sphere</span>
          <span>🌿 Leaf & Co.</span>
          <span>◎ Horizon</span>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-7xl mx-auto px-8 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: "🍃", title: "Craft with Confidence", desc: "Built-in guardrails, version history, and prompt testing help you ship prompts that perform." },
            { icon: "✦", title: "Organize Everything", desc: "Folders, tags, and smart collections keep your prompts organized as your team grows." },
            { icon: "📊", title: "Measure What Matters", desc: "Track quality, cost, and performance over time to continuously improve your prompts." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl p-6" style={{ background: "#261e18", border: "1px solid rgba(193,122,92,0.12)" }}>
              <div className="text-2xl mb-3" style={{ color: "#8a9a6b" }}>{f.icon}</div>
              <h3 className="font-semibold mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>{f.title}</h3>
              <p className="text-sm leading-relaxed mb-4" style={{ color: "#a89888" }}>{f.desc}</p>
              <button className="text-sm" style={{ color: "#c17a5c" }}>Learn more →</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
