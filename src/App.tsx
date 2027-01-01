import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent, MouseEvent as ReactMouseEvent, ReactNode } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import tuscany from "./assets/tuscany.png";
import projectsData from "./data/projects.json";

type ProjectEntry = {
  id: string;
  title: string;
  kicker: string;
  outcome: string;
  year: string;
  summary: string;
  failureReason?: string;
  succeeded: string[];
  failed: string[];
  next: string[];
  evidence: string[];
  images?: string[];
  stack: string[];
  links: { label: string; url: string }[];
};

const PROJECTS = projectsData as ProjectEntry[];

function readProjectId(): string | null {
  const match = window.location.hash.match(/^#\/project\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

const OUTCOME_META: Record<string, { label: string; bg: string; fg: string; border: string }> = {
  succeeded: { label: "Succeeded", bg: "rgba(16, 185, 129, 0.32)", fg: "#064e3b", border: "rgba(6, 95, 70, 0.5)" },
  active: { label: "In progress", bg: "rgba(245, 158, 11, 0.36)", fg: "#78350f", border: "rgba(120, 53, 15, 0.5)" },
  failed: { label: "Failed", bg: "rgba(239, 68, 68, 0.34)", fg: "#7f1d1d", border: "rgba(127, 29, 29, 0.5)" },
  concept: { label: "Concept", bg: "rgba(148, 163, 184, 0.36)", fg: "#1e293b", border: "rgba(30, 41, 59, 0.4)" },
  research: { label: "Exploration", bg: "rgba(139, 92, 246, 0.34)", fg: "#4c1d95", border: "rgba(76, 29, 149, 0.5)" },
  unresolved: { label: "Unresolved", bg: "rgba(100, 116, 139, 0.34)", fg: "#1f2937", border: "rgba(31, 41, 55, 0.4)" },
};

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
  const [projectId, setProjectId] = useState<string | null>(() => readProjectId());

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
    const sync = () => {
      const id = readProjectId();
      setProjectId(id);
      if (id) {
        window.scrollTo(0, 0);
      } else {
        const target = window.location.hash.slice(1);
        if (target) {
          setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "smooth" }), 60);
        }
      }
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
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

  const selectedProject = projectId ? PROJECTS.find((p) => p.id === projectId) : undefined;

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
    <div className="relative min-h-screen w-full overflow-x-hidden">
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

        {selectedProject ? (
          <ProjectDetail project={selectedProject} />
        ) : (
        <>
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
            <CopyChip label="wayezmok@gmail.com" value="wayezmok@gmail.com" icon="✉" copiedKey="email" copied={copied} onCopy={copy} />
            <CopyChip label="438-365-9151" value="438-365-9151" icon="☏" copiedKey="phone" copied={copied} onCopy={copy} />
          </div>
        </section>

        {/* Skills */}
        <Section id="skills" title="My Skills" subtitle="Tap a skill to see the tools">
          <SkillsGrid tiltStyle={cardTilt} />
        </Section>

        {/* Work */}
        <Section id="work" title="Selected Work" subtitle="Real projects I have built and shipped">
          <ProjectGrid projects={PROJECTS} tiltStyle={cardTilt} />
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
        </>
        )}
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

const SKILLS: [string, string][] = [
  ["3D & WebGL", "Three.js, React Three Fiber, Drei, custom shaders"],
  ["Motion", "Framer Motion, GSAP, Lenis, physics-driven motion"],
  ["Frontend", "React, TypeScript, Vite, Next.js, TanStack"],
  ["Design Systems", "Tailwind CSS, design tokens, component libraries, UI/UX"],
  ["Backend & Cloud", "Node, Cloudflare Workers, Cloudflare Pages, Supabase, Netlify, REST & RPC"],
  ["AI Assistants & Agents", "Cloudflare Workers AI, AI Gateway, Gemini, Perplexity, Gemma, multi-agent orchestration, token budgets"],
  ["On-device AI", "Transformers.js, local speech recognition, voice input, local-first storage"],
  ["AI Workflows", "NotebookLM, prompt design, LLM scripting, research automation, knowledge graphs"],
  ["Data & Search", "IndexedDB, knowledge graphs, Markdown pipelines, document capture"],
  ["Desktop & Mobile", "Electron, Capacitor, Android, IndexedDB"],
  ["Integrations", "Telegram Bot API, Google OAuth, Google Drive, Google Calendar, custom connectors"],
  ["Craft", "Micro-interactions, accessibility, performance, responsive layouts"],
];

function SkillsGrid({ tiltStyle }: { tiltStyle: (mult?: number) => CSSProperties }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {SKILLS.map(([title, detail]) => {
        const isOpen = open === title;
        return (
          <button
            key={title}
            type="button"
            onClick={() => setOpen(isOpen ? null : title)}
            aria-expanded={isOpen}
            style={{ ...tiltStyle(0.2), textAlign: "left" }}
            className="glass rounded-2xl px-4 py-3 text-slate-900 transition hover:bg-white/25"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">{title}</span>
              <span className="text-xs text-slate-800/90" aria-hidden>{isOpen ? "−" : "+"}</span>
            </span>
            {isOpen && <span className="mt-2 block text-sm text-slate-800/90">{detail}</span>}
          </button>
        );
      })}
    </div>
  );
}

const ATRIUM_CHILD_IDS = [
  "second-brain",
  "atrium-council",
  "cloud-identity",
  "telegram-pipeline",
  "instagram-ingestion",
  "sirius-wearable",
];

function StatusPill({ outcome }: { outcome: string }) {
  const meta = OUTCOME_META[outcome] ?? {
    label: outcome,
    bg: "rgba(255, 255, 255, 0.35)",
    fg: "#0f172a",
    border: "rgba(255, 255, 255, 0.45)",
  };
  return (
    <span
      className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{ backgroundColor: meta.bg, color: meta.fg, border: `1px solid ${meta.border}` }}
    >
      {meta.label}
    </span>
  );
}

function FailureNote({ reason, className = "mt-4" }: { reason?: string; className?: string }) {
  if (!reason) return null;
  return (
    <div
      className={`${className} rounded-2xl px-4 py-3 text-sm text-slate-900`}
      style={{ backgroundColor: "rgba(239, 68, 68, 0.18)", border: "1px solid rgba(127, 29, 29, 0.4)" }}
    >
      <span className="font-semibold">Why it failed: </span>
      {reason}
    </div>
  );
}

function TagList({ tags, className = "mt-4" }: { tags: string[]; className?: string }) {
  if (tags.length === 0) return null;
  return (
    <div className={`${className} flex flex-wrap gap-1.5`}>
      {tags.map((tag) => (
        <span key={tag} className="rounded-full bg-white/40 px-2.5 py-0.5 text-xs text-slate-900">
          {tag}
        </span>
      ))}
    </div>
  );
}

function ExternalLinks({ links }: { links: ProjectEntry["links"] }) {
  return (
    <>
      {links.map((link, i) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={
            i === 0
              ? "rounded-full bg-emerald-900/85 px-4 py-2 text-sm text-white shadow-lg backdrop-blur-md transition hover:bg-emerald-900"
              : "glass rounded-full px-4 py-2 text-sm text-slate-900 transition hover:bg-white/25"
          }
        >
          {link.label} ↗
        </a>
      ))}
    </>
  );
}

function SeeMoreLink({ id }: { id: string }) {
  return (
    <a
      href={`#/project/${id}`}
      className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-white/25"
    >
      See more →
    </a>
  );
}

function ProjectCard({
  project: p,
  tiltStyle,
  wide = false,
  children,
}: {
  project: ProjectEntry;
  tiltStyle: (mult?: number) => CSSProperties;
  wide?: boolean;
  children?: ReactNode;
}) {
  return (
    <article
      style={{ ...tiltStyle(0.25), ...(wide ? { gridColumn: "1 / -1" } : {}) }}
      className="glass flex flex-col rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <StatusPill outcome={p.outcome} />
        <span className="text-xs text-slate-800/90">{p.year}</span>
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-800/90">{p.kicker}</p>
      <h3 className="mt-1 text-xl font-bold text-slate-900">{p.title}</h3>
      <p className="mt-2 text-sm text-slate-800/90">{p.summary}</p>
      <FailureNote reason={p.failureReason} />
      <TagList tags={p.stack} />
      {children}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <ExternalLinks links={p.links} />
        <SeeMoreLink id={p.id} />
      </div>
    </article>
  );
}

function ProjectGrid({ projects, tiltStyle }: { projects: ProjectEntry[]; tiltStyle: (mult?: number) => CSSProperties }) {
  const [openChild, setOpenChild] = useState<string | null>(null);
  const root = projects.find((p) => p.id === "atrium");
  const treeChildren = ATRIUM_CHILD_IDS
    .map((id) => projects.find((p) => p.id === id))
    .filter((p): p is ProjectEntry => Boolean(p));
  const childIds = new Set(treeChildren.map((p) => p.id));
  const others = projects.filter((p) => p.id !== "atrium" && !childIds.has(p.id));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {root && (
        <ProjectCard project={root} tiltStyle={tiltStyle} wide>
          {treeChildren.length > 0 && (
            <div className="mt-5 rounded-2xl bg-white/25 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-800/90">
                  ATRIUM project tree
                </span>
                <span className="text-xs text-slate-800/90">{treeChildren.length} sub-projects · tap to expand</span>
              </div>
              <ul
                className="mt-3 space-y-2"
                style={{ borderLeft: "2px solid rgba(255,255,255,0.7)", marginLeft: "6px", paddingLeft: "16px" }}
              >
                {treeChildren.map((child) => {
                  const isOpen = openChild === child.id;
                  return (
                    <li key={child.id} style={{ position: "relative" }}>
                      <span
                        aria-hidden
                        style={{
                          position: "absolute",
                          left: "-16px",
                          top: "17px",
                          width: "16px",
                          height: "2px",
                          backgroundColor: "rgba(255,255,255,0.7)",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setOpenChild(isOpen ? null : child.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-3 rounded-xl bg-white/30 px-3 py-2 text-left text-slate-900 transition hover:bg-white/60"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            aria-hidden
                            style={{
                              width: "8px",
                              height: "8px",
                              borderRadius: "9999px",
                              backgroundColor: (OUTCOME_META[child.outcome] ?? { fg: "#0f172a" }).fg,
                            }}
                          />
                          <span className="text-sm font-semibold text-slate-900">{child.title}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <StatusPill outcome={child.outcome} />
                          <span className="text-sm font-semibold" aria-hidden>{isOpen ? "−" : "+"}</span>
                        </span>
                      </button>
                      {isOpen && (
                        <div className="mt-2 rounded-xl bg-white/25 px-3 py-3">
                          <p className="text-sm text-slate-800/90">{child.summary}</p>
                          <FailureNote reason={child.failureReason} className="mt-3" />
                          <TagList tags={child.stack} className="mt-3" />
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <ExternalLinks links={child.links} />
                            <SeeMoreLink id={child.id} />
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </ProjectCard>
      )}
      {others.map((p) => (
        <ProjectCard key={p.id} project={p} tiltStyle={tiltStyle} />
      ))}
    </div>
  );
}

function ProjectDetail({ project }: { project: ProjectEntry }) {
  const images = project.images ?? [];
  return (
    <main className="relative px-4 py-24" style={{ paddingTop: "7.5rem" }}>
      <div className="mx-auto max-w-2xl space-y-6">
        <BackLink />

        <article className="glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <StatusPill outcome={project.outcome} />
            <span className="text-xs text-slate-800/90">{project.year}</span>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-800/90">{project.kicker}</p>
          <h1 className="mt-1 text-4xl font-black text-slate-900 sm:text-5xl">{project.title}</h1>
          <p className="mt-4 text-base text-slate-800/90">{project.summary}</p>
          <FailureNote reason={project.failureReason} className="mt-5" />
          <TagList tags={project.stack} className="mt-5" />
          {project.links.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              <ExternalLinks links={project.links} />
            </div>
          )}
        </article>

        {images.length > 0 && (
          <section className="glass rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">Pictures</h2>
            <div className="mt-4 space-y-4">
              {images.map((src) => (
                <a
                  key={src}
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block overflow-hidden rounded-2xl ring-1 ring-white/30"
                  title="Open the full picture"
                >
                  <img
                    src={src}
                    alt={`${project.title} screenshot`}
                    loading="lazy"
                    style={{ display: "block", width: "auto", maxWidth: "100%", margin: "0 auto" }}
                  />
                </a>
              ))}
            </div>
          </section>
        )}

        <DetailList title="What worked" items={project.succeeded} tone="good" />
        <DetailList title="What failed or is still open" items={project.failed} tone="bad" />
        <DetailList title="What comes next" items={project.next} tone="plain" />
        <DetailList title="Evidence" items={project.evidence} tone="plain" />

        <div className="flex justify-center">
          <BackLink />
        </div>
      </div>
    </main>
  );
}

function BackLink() {
  return (
    <a href="#work" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-slate-900 hover:bg-white/25">
      ← Back to all projects
    </a>
  );
}

function DetailList({ title, items, tone }: { title: string; items: string[]; tone: "good" | "bad" | "plain" }) {
  if (items.length === 0) return null;
  const dot = tone === "good" ? "bg-emerald-700" : tone === "bad" ? "bg-red-700" : "bg-slate-700";
  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3 text-sm text-slate-800/90">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
