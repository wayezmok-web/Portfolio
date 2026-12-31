import { useEffect, useRef, useState } from "react";
import type { FormEvent, MouseEvent as ReactMouseEvent, ReactNode } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import tuscany from "./assets/tuscany.png";

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (value: string, key: string) => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000);
    });
  };
  return { copied, copy };
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const { copied, copy } = useCopy();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [formState, setFormState] = useState<"idle" | "loading" | "success">("idle");
  const [captchaToken, setCaptchaToken] = useState<string>("");
  const [captchaWarning, setCaptchaWarning] = useState(false);
  const captchaRef = useRef<HCaptcha>(null);


  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ x, y });
    };
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const cardTilt = (mult = 1) => ({
    transform: `perspective(1000px) rotateY(${tilt.x * 2 * mult}deg) rotateX(${-tilt.y * 2 * mult}deg) translate3d(${tilt.x * 6 * mult}px, ${tilt.y * 6 * mult}px, 0)`,
    transition: "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
  });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    // Honeypot: if a bot fills this hidden field, silently drop the submission
    const botcheck = (formEl.elements.namedItem("botcheck") as HTMLInputElement | null)?.value;
    if (botcheck) {
      setFormState("success");
      return;
    }
    if (!captchaToken) {
      setCaptchaWarning(true);
      return;
    }
    setCaptchaWarning(false);
    setFormState("loading");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: "a97645d0-ee14-4514-b240-a7b97fc96993",
          subject: "New portfolio inquiry from " + name,
          from_name: name,
          name,
          email,
          message: details,
          botcheck: "",
          "h-captcha-response": captchaToken,
        }),
      });
      const data = await res.json().catch(() => null);
      if (data?.success) {
        setFormState("success");
        setName("");
        setEmail("");
        setDetails("");
        setCaptchaToken("");
        captchaRef.current?.resetCaptcha();
      } else {
        setFormState("idle");
      }
    } catch {
      setFormState("idle");
    }
  };




  return (
    <div ref={wrapperRef} className="relative min-h-screen w-full overflow-x-hidden">
      {/* Fixed backdrop */}
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-cover bg-center"
        style={{
          backgroundImage: `url(${tuscany})`,
          transform: `translate3d(${tilt.x * -8}px, ${scrollY * -0.15 + tilt.y * -8}px, 0) scale(1.05)`,
          transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
      <div aria-hidden className="fixed inset-0 -z-10 bg-gradient-to-b from-transparent via-transparent to-black/25" />

      {/* Preloader */}
      {loading && <Preloader />}

      <div
        className="transition-all duration-700 ease-out"
        style={{
          opacity: loading ? 0 : 1,
          transform: loading ? "scale(0.95)" : "scale(1)",
        }}
      >
        {/* Nav */}
        <header className="fixed left-1/2 top-6 z-40 w-[min(92%,1100px)] -translate-x-1/2">
          <nav className="glass flex items-center justify-between rounded-full px-6 py-3">
            <a href="#top" className="flex items-center gap-2 text-slate-900 font-semibold">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-orange-400 to-rose-500 text-white text-xs">✦</span>
              <span className="truncate">𝒎𝒐𝒌𝒉𝒕𝒂𝒓 𝒎𝒂𝒅𝒂𝒏𝒊</span>
            </a>
            <ul className="hidden items-center gap-1 sm:flex">
              {[
                { href: "#skills", label: "My Skills" },
                { href: "#work", label: "View Work" },
                { href: "#contact", label: "Contact Me" },
              ].map((l) => (
                <li key={l.href}>
                  <MagneticLink href={l.href} label={l.label} />
                </li>
              ))}
            </ul>
          </nav>
        </header>

        {/* Hero */}
        <section id="top" className="relative flex min-h-screen flex-col items-center justify-center px-4 pt-28 text-center">
          <div style={cardTilt(0.6)} className="glass mb-6 rounded-full px-4 py-1.5 text-xs tracking-[0.2em] text-slate-800">
            PORTFOLIO · AVAILABLE FOR WORK
          </div>
          <h1
            style={cardTilt(0.4)}
            className="max-w-4xl bg-gradient-to-b from-white to-white/70 bg-clip-text text-6xl font-black tracking-tight text-transparent drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)] sm:text-7xl md:text-8xl"
          >
            𝒎𝒐𝒌𝒉𝒕𝒂𝒓 𝒎𝒂𝒅𝒂𝒏𝒊
          </h1>
          <p className="mt-3 text-lg italic text-orange-200/95 drop-shadow-md">
            3D Web Designer & Developer
          </p>
          <p className="mt-5 max-w-xl text-base text-white/90 drop-shadow-md">
            I craft immersive, physics-driven web experiences — blending 3D scenes, motion and clean frontend engineering into interfaces that feel alive.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#skills" className="glass rounded-full px-5 py-2.5 text-sm text-slate-900 hover:bg-white/25">
              My Skills ↗
            </a>
            <a href="#work" className="glass rounded-full px-5 py-2.5 text-sm text-slate-900 hover:bg-white/25">
              View Work ↗
            </a>
            <a
              href="#contact"
              className="rounded-full bg-emerald-900/85 px-5 py-2.5 text-sm text-white shadow-lg backdrop-blur-md hover:bg-emerald-900"
            >
              Contact Me ↗
            </a>
          </div>

          {/* Contact chip */}
          <div style={cardTilt(0.8)} className="glass mt-12 flex flex-wrap items-center justify-center gap-2 rounded-full px-2 py-2 text-sm text-slate-900">
            <CopyChip label="cientflow1@gmail.com" value="cientflow1@gmail.com" icon="✉" copiedKey="email" copied={copied} onCopy={copy} />
            <CopyChip label="438-365-9151" value="438-365-9151" icon="☏" copiedKey="phone" copied={copied} onCopy={copy} />
          </div>
        </section>

        {/* Skills */}
        <Section id="skills" title="My Skills" subtitle="Tools I reach for daily">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["3D & WebGL", "Three.js, React Three Fiber, Drei, shaders"],
              ["Motion", "Framer Motion, GSAP, Lenis, physics"],
              ["Frontend", "React, TypeScript, Next, TanStack"],
              ["Design Systems", "Tailwind, tokens, component libraries"],
              ["Backend Glue", "Node, edge functions, REST & RPC"],
              ["Craft", "Micro-interactions, accessibility, performance"],
            ].map(([t, d]) => (
              <div key={t} style={cardTilt(0.5)} className="glass rounded-2xl p-5">
                <h3 className="text-lg font-semibold text-slate-900">{t}</h3>
                <p className="mt-1 text-sm text-slate-800/90">{d}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Work */}
        <Section id="work" title="Selected Work" subtitle="Interactive experiments & tools">
          <div className="grid gap-6 lg:grid-cols-2">
            <div style={cardTilt(0.4)} className="glass rounded-3xl p-5 sm:p-6">
              <h3 className="text-lg font-semibold text-slate-900">Before / After Slider</h3>
              <p className="mt-1 text-sm text-slate-800/90">Drag the handle to reveal the redesign.</p>
              <div className="mt-4"><BeforeAfter /></div>
            </div>
            <div style={cardTilt(0.4)} className="glass rounded-3xl p-5 sm:p-6">
              <h3 className="text-lg font-semibold text-slate-900">Project Budget Calculator</h3>
              <p className="mt-1 text-sm text-slate-800/90">Estimate your build in seconds.</p>
              <div className="mt-4"><BudgetCalculator /></div>
            </div>
            <FoilCard
              title="Holographic Foil Card"
              subtitle="Hover to tilt · iridescent flare tracks your cursor"
              tag="3D · CSS Shader"
            />
            <div style={cardTilt(0.4)} className="glass rounded-3xl p-5 sm:p-6">
              <h3 className="text-lg font-semibold text-slate-900">AI Prompt Sandbox</h3>
              <p className="mt-1 text-sm text-slate-800/90">Pick a prompt and watch the code stream in.</p>
              <div className="mt-4"><PromptSandbox /></div>
            </div>
          </div>
          <div className="mt-8">
            <Marquee />
          </div>
        </Section>

        {/* Contact */}
        <Section id="contact" title="Contact Me" subtitle="Let's build something alive">
          <div className="mx-auto max-w-2xl">
            <form onSubmit={submit} method="POST" action="https://api.web3forms.com/submit" className="glass space-y-4 rounded-3xl p-6 sm:p-8">
              <input type="hidden" name="access_key" value="a97645d0-ee14-4514-b240-a7b97fc96993" />
              {/* Honeypot field — must stay empty; hidden from real users */}
              <input
                type="checkbox"
                name="botcheck"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: 0, height: 0, opacity: 0 }}
              />

              {formState === "success" ? (
                <div className="py-10 text-center">
                  <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-emerald-500/90 text-white">✓</div>
                  <h3 className="text-xl font-semibold text-slate-900">Message sent</h3>
                  <p className="mt-1 text-sm text-slate-800/90">Thanks — I'll reply within a day.</p>
                  <button
                    type="button"
                    onClick={() => setFormState("idle")}
                    className="mt-6 rounded-full bg-white/40 px-5 py-2 text-sm text-slate-900 hover:bg-white/60"
                  >
                    Send another
                  </button>
                </div>
              ) : (
                <>
                  <Field label="Name">
                    <input
                      required maxLength={100} value={name} onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl bg-white/40 px-4 py-3 text-slate-900 placeholder-slate-600 outline-none ring-1 ring-white/30 focus:ring-2 focus:ring-white/60"
                      placeholder="Your name"
                    />
                  </Field>
                  <Field label="Email Address">
                    <input
                      required type="email" maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl bg-white/40 px-4 py-3 text-slate-900 placeholder-slate-600 outline-none ring-1 ring-white/30 focus:ring-2 focus:ring-white/60"
                      placeholder="you@domain.com"
                    />
                  </Field>
                  <Field label="Project Details">
                    <textarea
                      required maxLength={2000} rows={5} value={details} onChange={(e) => setDetails(e.target.value)}
                      className="w-full resize-none rounded-xl bg-white/40 px-4 py-3 text-slate-900 placeholder-slate-600 outline-none ring-1 ring-white/30 focus:ring-2 focus:ring-white/60"
                      placeholder="Tell me about the project…"
                    />
                  </Field>
                  <div className="pt-1">
                    <HCaptcha
                      ref={captchaRef}
                      sitekey="50b2fe65-b00b-4b9e-ad62-3ba471098be2"
                      reCaptchaCompat={false}
                      theme="dark"
                      onVerify={(token) => {
                        setCaptchaToken(token);
                        setCaptchaWarning(false);
                      }}
                      onExpire={() => setCaptchaToken("")}
                    />
                  </div>
                  {captchaWarning && (
                    <div
                      role="alert"
                      className="glass flex items-center gap-3 rounded-xl border border-white/30 px-4 py-3 text-sm text-slate-900 shadow-lg animate-in fade-in slide-in-from-top-2"
                    >
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-400/90 text-white">!</span>
                      <span>Please complete the captcha verification to send your message.</span>
                    </div>
                  )}
                  <button

                    type="submit"
                    disabled={formState === "loading"}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900/90 px-5 py-3 text-white shadow-lg transition hover:bg-emerald-900 disabled:opacity-70"
                  >
                    {formState === "loading" ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        Sending…
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </button>
                </>
              )}
            </form>
          </div>
          <p className="mt-8 text-center text-xs text-white/70">© {new Date().getFullYear()} Mokhtar Madani</p>
        </Section>
      </div>
    </div>
  );
}

function Section({ id, title, subtitle, children }: { id: string; title: string; subtitle: string; children: ReactNode }) {
  return (
    <section id={id} className="relative px-4 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-bold text-white drop-shadow-md sm:text-5xl">{title}</h2>
          <p className="mt-2 text-white/80 drop-shadow">{subtitle}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-900">{label}</span>
      {children}
    </label>
  );
}

function CopyChip({
  label, value, icon, copiedKey, copied, onCopy,
}: {
  label: string; value: string; icon: string; copiedKey: string;
  copied: string | null; onCopy: (v: string, k: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onCopy(value, copiedKey)}
      className="relative flex items-center gap-2 rounded-full px-4 py-2 transition hover:bg-white/30"
    >
      <span className="text-slate-700">{icon}</span>
      <span>{label}</span>
      <span
        className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-md bg-slate-900/90 px-2.5 py-1 text-xs text-white shadow-lg transition-opacity duration-500 ${copied === copiedKey ? "opacity-100" : "opacity-0"}`}
      >
        Copied to clipboard!
      </span>
    </button>
  );
}

function Preloader() {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur-md">
      <svg width="80" height="80" viewBox="0 0 80 80" className="text-white">
        <circle cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
        <circle
          cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeDasharray="60 200" transform="rotate(-90 40 40)"
        >
          <animateTransform attributeName="transform" type="rotate" from="0 40 40" to="360 40 40" dur="1.2s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  );
}

function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromClientX = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  };

  useEffect(() => {
    const move = (e: MouseEvent | TouchEvent) => {
      if (!dragging.current) return;
      const x = "touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      setFromClientX(x);
    };
    const up = () => (dragging.current = false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-2xl ring-1 ring-white/30"
      onMouseDown={(e) => { dragging.current = true; setFromClientX(e.clientX); }}
      onTouchStart={(e) => { dragging.current = true; setFromClientX(e.touches[0].clientX); }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600">
        <div className="absolute inset-0 grid place-items-center text-white">
          <div className="text-center">
            <div className="text-xs uppercase tracking-[0.3em] opacity-80">After</div>
            <div className="mt-2 text-3xl font-bold">Refined & Alive</div>
            <div className="mx-auto mt-4 h-2 w-40 rounded-full bg-white/60" />
            <div className="mx-auto mt-2 h-2 w-28 rounded-full bg-white/40" />
          </div>
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-white/25 px-3 py-1 text-xs text-white backdrop-blur-md">After</span>
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-600 to-slate-800"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <div className="absolute inset-0 grid place-items-center text-white/90">
          <div className="text-center">
            <div className="text-xs uppercase tracking-[0.3em] opacity-70">Before</div>
            <div className="mt-2 text-3xl font-bold">Plain & Static</div>
            <div className="mx-auto mt-4 h-2 w-32 rounded-full bg-white/30" />
            <div className="mx-auto mt-2 h-2 w-20 rounded-full bg-white/20" />
          </div>
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-black/30 px-3 py-1 text-xs text-white backdrop-blur-md">Before</span>
      </div>
      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
        <div className="absolute inset-y-0 -ml-px w-0.5 bg-white/80 shadow-[0_0_20px_rgba(255,255,255,0.6)]" />
        <div className="glass pointer-events-auto absolute top-1/2 -ml-5 grid h-10 w-10 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full text-slate-900 shadow-lg">
          <span className="text-xs">⇔</span>
        </div>
      </div>
    </div>
  );
}

function useTicker(target: number) {
  const [val, setVal] = useState(target);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    const start = val;
    const delta = target - start;
    const t0 = performance.now();
    const dur = 450;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(start + delta * eased);
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return val;
}

function BudgetCalculator() {
  const [pages, setPages] = useState(5);
  const [animations, setAnimations] = useState(3);
  const [rush, setRush] = useState(false);
  const base = 250;
  const total = Math.round((base + pages * 180 + animations * 220) * (rush ? 1.35 : 1));
  const shown = useTicker(total);

  return (
    <div className="space-y-5">
      <Slider label="Number of Pages" value={pages} min={1} max={20} onChange={setPages} suffix={pages === 1 ? "page" : "pages"} />
      <Slider label="Custom Animations" value={animations} min={0} max={10} onChange={setAnimations} suffix={animations === 1 ? "scene" : "scenes"} />
      <div className="flex items-center justify-between rounded-xl bg-white/25 px-4 py-3">
        <span className="text-sm text-slate-900">Rush delivery (2 weeks)</span>
        <button
          type="button"
          onClick={() => setRush((r) => !r)}
          className={`relative h-6 w-11 rounded-full transition-colors ${rush ? "bg-emerald-600" : "bg-slate-400/60"}`}
          aria-pressed={rush}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${rush ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </div>
      <div className="flex items-end justify-between rounded-2xl bg-gradient-to-br from-emerald-900/90 to-teal-800/90 px-5 py-4 text-white shadow-lg">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] opacity-80">Estimated total</div>
          <div className="mt-1 text-xs opacity-70">Ballpark, final quote after chat</div>
        </div>
        <div className="text-3xl font-bold tabular-nums">${Math.round(shown).toLocaleString("en-US")}</div>
      </div>
      <a
        href="#contact"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        }}
        className="glass flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-center text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-white/25"
      >
        Lock in this Quote <span aria-hidden>→</span>
      </a>
    </div>
  );
}

function Slider({ label, value, min, max, onChange, suffix }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void; suffix: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-900">{label}</span>
        <span className="rounded-full bg-white/40 px-2.5 py-0.5 text-xs text-slate-900 tabular-nums">{value} {suffix}</span>
      </div>
      <input
        type="range" min={min} max={max} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-emerald-700"
      />
    </div>
  );
}

function Marquee() {
  const items = [
    "React", "TypeScript", "Three.js", "R3F", "GSAP", "Framer Motion",
    "Tailwind", "Next.js", "TanStack", "Node", "Vite", "Shaders",
  ];
  const loop = [...items, ...items];
  return (
    <div className="glass overflow-hidden rounded-2xl py-4">
      <div className="marquee-track flex w-max gap-8 whitespace-nowrap px-4 text-sm font-medium text-slate-900">
        {loop.map((it, i) => (
          <span key={i} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-700/70" />
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}

function MagneticLink({ href, label }: { href: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [t, setT] = useState({ x: 0, y: 0, s: 1 });

  const onMove = (e: ReactMouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const radius = 90;
    const pull = Math.max(0, 1 - dist / radius);
    setT({ x: dx * 0.35 * pull, y: dy * 0.5 * pull, s: 1 + 0.12 * pull });
  };
  const reset = () => setT({ x: 0, y: 0, s: 1 });

  return (
    <a
      ref={ref}
      href={href}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="inline-block rounded-full px-4 py-2 text-sm text-slate-800 hover:bg-white/20"
      style={{
        transform: `translate3d(${t.x}px, ${t.y}px, 0) scale(${t.s})`,
        transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms",
      }}
    >
      {label}
    </a>
  );
}

function FoilCard({ title, subtitle, tag }: { title: string; subtitle: string; tag: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ x: 50, y: 50, rx: 0, ry: 0, active: false });

  const onMove = (e: ReactMouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const py = ((e.clientY - r.top) / r.height) * 100;
    const rx = (py - 50) / 6;
    const ry = -(px - 50) / 6;
    setM({ x: px, y: py, rx: -rx, ry, active: true });
  };
  const reset = () => setM((s) => ({ ...s, rx: 0, ry: 0, active: false }));

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="group relative overflow-hidden rounded-3xl p-[1px]"
      style={{
        transform: `perspective(900px) rotateX(${m.rx}deg) rotateY(${m.ry}deg)`,
        transition: "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      <div className="glass relative overflow-hidden rounded-3xl p-5 sm:p-6">
        {/* Content */}
        <div className="relative z-10">
          <span className="inline-block rounded-full bg-white/30 px-2.5 py-0.5 text-xs text-slate-900">{tag}</span>
          <h3 className="mt-3 text-lg font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-sm text-slate-800/90">{subtitle}</p>
          <div className="mt-6 aspect-[16/10] w-full rounded-2xl bg-gradient-to-br from-fuchsia-500/70 via-indigo-500/70 to-emerald-500/70 shadow-inner ring-1 ring-white/40">
            <div className="grid h-full w-full place-items-center text-white/95">
              <div className="text-center">
                <div className="text-xs uppercase tracking-[0.3em] opacity-80">Premium</div>
                <div className="mt-2 text-3xl font-bold drop-shadow">Foil Flare</div>
              </div>
            </div>
          </div>
        </div>
        {/* Iridescent foil sweep */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-color-dodge"
          style={{
            opacity: m.active ? 0.85 : 0.35,
            background: `radial-gradient(circle at ${m.x}% ${m.y}%, rgba(255,255,255,0.55) 0%, rgba(255,180,255,0.25) 18%, rgba(120,220,255,0.18) 34%, transparent 55%)`,
            transition: "opacity 250ms ease",
          }}
        />
        {/* Holographic hue band */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{
            opacity: m.active ? 0.6 : 0.25,
            background: `conic-gradient(from ${m.x * 3.6}deg at ${m.x}% ${m.y}%, #ff9bd2, #ffd18a, #a2f0c1, #9ad0ff, #d0a9ff, #ff9bd2)`,
            filter: "blur(18px)",
            transition: "opacity 250ms ease",
          }}
        />
        {/* Glare highlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(200px circle at ${m.x}% ${m.y}%, rgba(255,255,255,0.35), transparent 60%)`,
          }}
        />
      </div>
    </div>
  );
}

function PromptSandbox() {
  const prompts: { label: string; code: string }[] = [
    {
      label: "Build a landing page",
      code: `> scaffold landing --stack tanstack --style glass
✔ routes/index.tsx created
✔ components/Hero.tsx created
export function Hero() {
  return (
    <section className="glass rounded-3xl p-10">
      <h1 className="text-5xl font-bold">Ship in minutes.</h1>
      <p className="mt-3 text-slate-700">A calm, fast landing page.</p>
    </section>
  );
}
✔ build ready · 128kb gzipped`,
    },
    {
      label: "Optimize an app",
      code: `> analyze bundle --target production
• splitting vendor chunk (react, tanstack)
• deferring below-the-fold images
• enabling http/2 preconnect
→ LCP: 3.1s  →  1.2s
→ CLS: 0.14 →  0.02
→ JS:   412kb → 168kb
✔ lighthouse: 98 / 100`,
    },
    {
      label: "Design a dashboard",
      code: `> generate dashboard --tokens semantic
✔ tokens/colors.css
✔ components/StatCard.tsx
<StatCard label="MRR" value="$24.8k" trend="+12%" />
<StatCard label="Users" value="8,204" trend="+3.4%" />
✔ dark mode: enabled
✔ a11y: AA contrast verified`,
    },
  ];
  const [active, setActive] = useState(0);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const run = () => {
    if (timer.current) window.clearInterval(timer.current);
    const full = prompts[active].code;
    setOutput("");
    setRunning(true);
    let i = 0;
    timer.current = window.setInterval(() => {
      i += Math.max(1, Math.round(Math.random() * 3));
      setOutput(full.slice(0, i));
      if (i >= full.length) {
        if (timer.current) window.clearInterval(timer.current);
        setRunning(false);
      }
    }, 18);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {prompts.map((p, i) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setActive(i)}
            className={`rounded-full px-3 py-1.5 text-xs transition ${
              active === i
                ? "bg-slate-900 text-white"
                : "bg-white/40 text-slate-900 hover:bg-white/60"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl bg-slate-950 ring-1 ring-white/10">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 text-xs text-slate-400">~/sandbox — {prompts[active].label}</span>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
            <span className={`h-2 w-2 rounded-full bg-emerald-400 ${running ? "animate-pulse" : ""}`} />
            {running ? "streaming" : "ready"}
          </span>
        </div>
        <pre className="min-h-[220px] whitespace-pre-wrap px-4 py-3 font-mono text-[12.5px] leading-relaxed text-emerald-300">
{output}
<span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-emerald-300 align-middle" style={{ animation: "blink 1s steps(1) infinite" }} />
        </pre>
      </div>
      <button
        type="button"
        onClick={run}
        disabled={running}
        className="w-full rounded-xl bg-emerald-900/90 px-4 py-2.5 text-sm text-white shadow-lg transition hover:bg-emerald-900 disabled:opacity-70"
      >
        {running ? "Generating…" : "Generate ↗"}
      </button>
    </div>
  );
}
