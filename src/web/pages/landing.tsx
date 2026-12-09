import { useLocation } from "wouter";
import { authClient } from "../lib/auth";

export default function Landing() {
  const [, navigate] = useLocation();
  const { data: session } = authClient.useSession();
  const isLoggedIn = !!session?.user;
  const goToApp = () => navigate(isLoggedIn ? "/app" : "/auth");

  return (
    <div className="min-h-screen" style={{ background: "#0c0a08", color: "#f5efe6" }}>
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate("/")}>
          <div className="w-7 h-7 flex items-center justify-center" style={{ color: "#d4a053" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h6l2 4-2 4H4V4zm10 0h6v8h-6l-2-4 2-4zM4 12h6l2 4-2 4H4v-8zm10 0h6v8h-6l-2-4 2-4z"/></svg>
          </div>
          <span className="text-xl font-semibold tracking-tight" style={{ fontFamily: "'Syne', sans-serif", color: "#d4a053" }}>MegaPrompt</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm" style={{ color: "#a89880" }}>
          <span className="cursor-pointer hover:text-[#f5efe6]">Product ▾</span>
          <span className="cursor-pointer hover:text-[#f5efe6]">Templates</span>
          <span className="cursor-pointer hover:text-[#f5efe6]">Library</span>
          <a href="/pricing" className="hover:text-[#f5efe6]">Pricing</a>
          <span className="cursor-pointer hover:text-[#f5efe6]">Journal</span>
        </div>
        <div className="flex items-center gap-5">
          <button onClick={() => navigate("/auth")} className="text-sm" style={{ color: "#a89880" }}>Sign in</button>
          <button onClick={goToApp} className="px-5 py-2.5 rounded-lg text-sm font-semibold" style={{ background: "#d4a053", color: "#0c0a08" }}>
            Start for free →
          </button>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-8 pt-12 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div className="pt-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-8" style={{ background: "#8b4513", color: "#f5efe6" }}>
              ✦ AI PROMPTS, ELEVATED
            </div>
            <h1 className="text-5xl md:text-6xl leading-[1.05] mb-6" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>
              The art of<br />
              prompting, <span style={{ color: "#d4a053" }}>perfected.</span>
            </h1>
            <p className="text-lg leading-relaxed mb-8" style={{ color: "#c4b8a8", maxWidth: "460px" }}>
              MegaPrompt helps designers, writers, and builders craft better prompts, get better outputs, and ship extraordinary work.
            </p>
            <div className="flex items-center gap-5 flex-wrap">
              <button onClick={goToApp} className="px-6 py-3.5 rounded-lg font-semibold" style={{ background: "#d4a053", color: "#0c0a08" }}>
                Start for free →
              </button>
              <button className="text-sm font-medium" style={{ color: "#a89880" }}>Explore templates →</button>
            </div>
            <div className="flex items-center gap-3 mt-8">
              <div className="flex -space-x-2">
                {["A","M","J"].map((l) => (
                  <div key={l} className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium" style={{ background: "#3a2e22", border: "2px solid #0c0a08", color: "#d4a053" }}>{l}</div>
                ))}
              </div>
              <div className="flex items-center gap-1 text-sm" style={{ color: "#d4a053" }}>★★★★★</div>
              <span className="text-sm" style={{ color: "#a89880" }}>Trusted by 12,000+ creators and teams</span>
            </div>
          </div>

          <div className="rounded-2xl p-6" style={{ background: "linear-gradient(145deg, #1f1812 0%, #16110c 100%)", border: "1px solid rgba(212,160,83,0.18)" }}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span style={{ color: "#d4a053" }}>✦</span>
                <span className="font-semibold text-lg">Prompt Builder</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full text-xs" style={{ background: "rgba(212,160,83,0.1)", color: "#d4a053" }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#d4a053" }} /> Generating
              </div>
            </div>
            <p className="text-sm mb-4" style={{ color: "#a89880" }}>Watch your prompt come to life.</p>
            <div className="rounded-xl p-4 mb-4 text-sm leading-relaxed font-mono" style={{ background: "#0c0a08", border: "1px solid rgba(212,160,83,0.12)", color: "#e8ddd0" }}>
              <div className="flex gap-3"><span style={{ color: "#6b5e50" }}>1</span><span>Act as a world-class brand strategist and copywriter with 20 years of</span></div>
              <div className="flex gap-3"><span style={{ color: "#6b5e50" }}>2</span><span>experience. Study the brand <span style={{ color: "#d4a053" }}>[cursor]</span> and audience. Create a</span></div>
              <div className="flex gap-3"><span style={{ color: "#6b5e50" }}>3</span><span>compelling brand story and tagline that feels timeless, human, and</span></div>
              <div className="flex gap-3"><span style={{ color: "#6b5e50" }}>4</span><span>slightly poetic. Output in a structured format with tone, story,</span></div>
              <div className="flex gap-3"><span style={{ color: "#6b5e50" }}>5</span><span>tagline, and key messaging pillars.</span></div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm" style={{ background: "#0c0a08", border: "1px solid rgba(212,160,83,0.15)", color: "#c4b8a8" }}>
                Claude 3.5 Sonnet ▾
              </div>
              <span className="text-xs" style={{ color: "#6b5e50" }}>198 tokens</span>
              <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium" style={{ background: "#d4a053", color: "#0c0a08" }}>
                ▶ Run
              </button>
            </div>
            <div className="rounded-xl p-4" style={{ background: "#0c0a08", border: "1px solid rgba(212,160,83,0.12)" }}>
              <div className="flex items-center gap-2 mb-2 text-sm" style={{ color: "#d4a053" }}>
                <span>▣</span> Output Preview
              </div>
              <p className="text-sm leading-relaxed mb-2" style={{ color: "#c4b8a8" }}>
                <span style={{ color: "#d4a053" }}>Tone:</span> Warm, literary, quietly confident
              </p>
              <p className="text-sm leading-relaxed mb-3" style={{ color: "#c4b8a8" }}>
                <span style={{ color: "#d4a053" }}>Story:</span> In a world of noise and speed, Verdant offers refuge—and reminds us that beauty grows in intention...
              </p>
              <button className="text-sm" style={{ color: "#d4a053" }}>View full output →</button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-8 pb-10">
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { icon: "📖", title: "Prompt Library", desc: "Curated, tested prompts for every craft. Filter by use case, model, tone, and style.", link: "Browse library →", deco: "🌿" },
            { icon: "✎", title: "Prompt Refinement", desc: "Iterate faster with suggestions that improve clarity, structure, and intent.", link: "Refine a prompt →", deco: "🌿" },
            { icon: "▣", title: "Version & Compare", desc: "Save versions, compare outputs, and build your prompt intelligence over time.", link: "View versions →", deco: "◈" },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl p-6 relative overflow-hidden" style={{ background: "#16110c", border: "1px solid rgba(212,160,83,0.12)" }}>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 text-4xl">{f.deco}</div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg mb-4" style={{ background: "#8b4513", color: "#f5efe6" }}>{f.icon}</div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm leading-relaxed mb-4" style={{ color: "#a89880" }}>{f.desc}</p>
              <button className="text-sm font-medium" style={{ color: "#d4a053" }}>{f.link}</button>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-8 pb-12">
        <div className="rounded-2xl px-6 py-4 flex items-center justify-between flex-wrap gap-4" style={{ background: "#16110c", border: "1px solid rgba(212,160,83,0.1)" }}>
          <span className="text-sm" style={{ color: "#a89880" }}>Trusted by thoughtful teams and independent creators.</span>
          <div className="flex items-center gap-8 text-sm" style={{ color: "#6b5e50" }}>
            <span>▣ Offscreen</span>
            <span>✦ Typewolf</span>
            <span>◈ Linear</span>
            <span>✶ Readwise</span>
            <span>▶ Framer</span>
          </div>
        </div>
      </section>
    </div>
  );
}
