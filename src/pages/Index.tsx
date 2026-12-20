import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Menu, X, ChevronDown, ShieldCheck, BookOpen, Users, Plug } from "lucide-react";
import edvanaLogo from "@/assets/edvana-icon-logo.png";

const NAV_ITEMS = ["How It Works", "Why Edvana", "Results", "Use Cases", "Demo"];

const Index = () => {
  const [session, setSession] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stayOnPage = searchParams.get("stay") === "true";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkSessionAndRedirect = async (session: unknown) => {
      if (session && !stayOnPage) {
        const typedSession = session as { user: { id: string } };

        const { data: adminRole } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", typedSession.user.id)
          .eq("role", "admin")
          .maybeSingle();

        if (adminRole) {
          navigate("/admin/dashboard");
          return;
        }

        const { data: instructorRole } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", typedSession.user.id)
          .eq("role", "instructor")
          .maybeSingle();

        if (instructorRole) {
          navigate("/instructor/dashboard");
          return;
        }

        navigate("/dashboard");
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      checkSessionAndRedirect(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        setTimeout(() => {
          checkSessionAndRedirect(session);
        }, 0);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, stayOnPage]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const [corpDropdownOpen, setCorpDropdownOpen] = useState(false);
  const corpDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (corpDropdownRef.current && !corpDropdownRef.current.contains(e.target as Node)) {
        setCorpDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleBookDemo = () => {
    window.location.href = "mailto:nigel@edvana.dev?subject=Demo Request&body=I'd like to schedule a demo of Edvana.";
  };

  const handleStartPilot = () => {
    window.location.href = "mailto:nigel@edvana.dev?subject=Pilot Conversation&body=I'd like to set up a pilot.";
  };

  const handleContact = () => {
    window.location.href = "mailto:nigel@edvana.dev?subject=Contact&body=";
  };

  return (
    <div className="landing-page min-h-screen">
      <Helmet>
        <title>Edvana — See student understanding in real time</title>
        <meta
          name="description"
          content="Instructors usually find out too late that students are lost. Edvana gives real-time visibility into understanding while class is still happening — so you can adjust before the moment passes."
        />
        <link rel="canonical" href="https://edvana.dev/" />
        <meta property="og:title" content="Edvana — See student understanding in real time" />
        <meta
          property="og:description"
          content="Real-time visibility into student understanding — while learning is happening. Adjust before the moment passes."
        />
        <meta property="og:url" content="https://edvana.dev/" />
      </Helmet>
      {/* ═══════════ HEADER ═══════════ */}
      <header
        className="sticky top-0 z-50 backdrop-blur-xl"
        style={{
          backgroundColor: "hsl(var(--landing-bg) / 0.85)",
          borderBottom: "1px solid hsl(var(--landing-border))",
        }}
      >
        <div className="max-w-[1120px] mx-auto px-6 h-[60px] flex items-center justify-between">
          {/* Left — Logo */}
          <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={() => scrollToSection("hero")}>
            <img
              src={edvanaLogo}
              alt="Edvana - Live Understanding Copilot"
              width={140}
              height={28}
              fetchPriority="high"
              decoding="async"
              className="h-7 w-auto transition-transform hover:scale-105"
            />
          </div>

          {/* Center — Nav (desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item, i) => (
              <span key={item} className="flex items-center">
                {i > 0 && (
                  <span
                    className="mx-3 w-[3px] h-[3px] rounded-full"
                    style={{ backgroundColor: "hsl(var(--landing-border))" }}
                  />
                )}
                <button
                  onClick={() => scrollToSection(item.toLowerCase().replace(/\s+/g, "-"))}
                  className="landing-nav-link"
                >
                  {item}
                </button>
              </span>
            ))}
          </nav>

          {/* Right — Utility (desktop) */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            <button onClick={handleBookDemo} className="landing-util-link">
              Book a Demo
            </button>
            <button onClick={handleStartPilot} className="landing-util-link">
              Book a Pilot
            </button>
            {/* Corporate dropdown */}
            <div className="relative" ref={corpDropdownRef}>
              <button
                onClick={() => setCorpDropdownOpen(!corpDropdownOpen)}
                className="landing-util-link flex items-center gap-1"
              >
                Corporate
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {corpDropdownOpen && (
                <div
                  className="absolute top-full right-0 mt-2 w-44 rounded-lg py-1 shadow-lg"
                  style={{
                    backgroundColor: "hsl(var(--landing-bg))",
                    border: "1px solid hsl(var(--landing-border))",
                  }}
                >
                  <button
                    onClick={() => {
                      navigate("/corporate/events");
                      setCorpDropdownOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-[13px] transition-colors hover:opacity-80"
                    style={{ color: "hsl(var(--landing-text))" }}
                  >
                    Events
                  </button>
                  <button
                    onClick={() => {
                      navigate("/corporate/enterprise");
                      setCorpDropdownOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-[13px] transition-colors hover:opacity-80"
                    style={{ color: "hsl(var(--landing-text))" }}
                  >
                    Enterprise
                  </button>
                </div>
              )}
            </div>
            <button onClick={() => navigate("/join")} className="landing-cta">
              Join Session
            </button>
          </div>

          {/* Mobile — CTA + Hamburger */}
          <div className="flex lg:hidden items-center gap-3">
            <button onClick={() => navigate("/join")} className="landing-cta text-xs px-4 py-2">
              Join Session
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg transition-colors"
              style={{ color: "hsl(var(--landing-text))" }}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden px-6 py-4 space-y-1"
            style={{
              backgroundColor: "hsl(var(--landing-surface))",
              borderTop: "1px solid hsl(var(--landing-border))",
            }}
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                onClick={() => {
                  scrollToSection(item.toLowerCase().replace(/\s+/g, "-"));
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2.5 landing-nav-link"
              >
                {item}
              </button>
            ))}
            <div className="pt-3 flex flex-col gap-2" style={{ borderTop: "1px solid hsl(var(--landing-border))" }}>
              <button onClick={handleBookDemo} className="landing-util-link text-left py-2">
                Book a Demo
              </button>
              <button onClick={handleStartPilot} className="landing-util-link text-left py-2">
                Book a Pilot
              </button>
              <button
                onClick={() => {
                  navigate("/corporate/events");
                  setMobileMenuOpen(false);
                }}
                className="landing-util-link text-left py-2"
              >
                Corporate Events
              </button>
              <button
                onClick={() => {
                  navigate("/corporate/enterprise");
                  setMobileMenuOpen(false);
                }}
                className="landing-util-link text-left py-2"
              >
                Corporate Enterprise
              </button>
              <button onClick={() => navigate("/join")} className="landing-util-link text-left py-2">
                Join Session
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ═══════════ JOIN SESSION BANNER ═══════════ */}
      <div className="px-6 pt-10 md:pt-12 pb-0" style={{ backgroundColor: "hsl(var(--landing-bg))" }}>
        <div
          className="max-w-[440px] mx-auto rounded-2xl px-5 py-4"
          style={{
            border: "1px solid hsl(var(--landing-border))",
            backgroundColor: "hsl(var(--landing-surface))",
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span
              className="w-2 h-2 rounded-full animate-pulse shrink-0"
              style={{ backgroundColor: "hsl(var(--landing-accent))" }}
            />
            <span className="text-[13px] font-medium" style={{ color: "hsl(var(--landing-text))" }}>
              Joining as a participant?
            </span>
          </div>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const code = (e.currentTarget.elements.namedItem("joinCode") as HTMLInputElement)?.value?.trim();
              if (code) navigate(`/join?code=${code}`);
            }}
          >
            <input
              name="joinCode"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Enter 6-digit code"
              maxLength={6}
              className="min-w-0 flex-1 h-9 rounded-lg border px-3 text-center font-mono text-sm tracking-widest bg-transparent focus:outline-none focus:ring-2"
              style={{
                borderColor: "hsl(var(--landing-border))",
                color: "hsl(var(--landing-text))",
              }}
            />
            <button type="submit" className="landing-cta h-9 px-5 text-[13px] shrink-0">
              Join
            </button>
          </form>
        </div>
      </div>

      {/* ═══════════ HERO ═══════════ */}
      <main>
        <section id="hero" className="relative pt-10 pb-16 md:pt-12 md:pb-20 px-6">
          <div className="max-w-[1120px] mx-auto grid lg:grid-cols-[1fr_1.05fr] gap-12 lg:gap-14 items-center">
            {/* Text block */}
            <div className="text-center lg:text-left">
              <p className="landing-eyebrow mb-4">Real-time visibility into student understanding</p>

              <h1
                className="text-4xl md:text-[48px] lg:text-[52px] font-bold leading-[1.08] tracking-[-0.025em] mb-5"
                style={{ color: "hsl(var(--landing-text))" }}
              >
                Know who's lost while class is still happening.
              </h1>

              <p
                className="text-lg leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0"
                style={{ color: "hsl(var(--landing-muted))" }}
              >
                See understanding live, so you can adjust before the moment passes.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 mb-7">
                <button onClick={() => navigate("/instructor/auth")} className="landing-cta px-8 py-3 text-[15px]">
                  Instructor Sign In
                </button>
                <button onClick={() => navigate("/auth")} className="landing-secondary-btn px-8 py-3 text-[15px]">
                  Student Sign In
                </button>
              </div>

              <div
                className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-[13px]"
                style={{ color: "hsl(var(--landing-muted))" }}
              >
                {["Live signal, not next-week data", "You approve every check-in", "No new tools to learn"].map(
                  (point) => (
                    <span key={point} className="flex items-center gap-2">
                      <span
                        className="w-1 h-1 rounded-full shrink-0"
                        style={{ backgroundColor: "hsl(var(--landing-accent))" }}
                      />
                      {point}
                    </span>
                  ),
                )}
              </div>
            </div>

            {/* ── Hero Visual: compact product story ── */}
            <div
              className="rounded-2xl overflow-hidden"
              role="img"
              aria-label="Edvana drafts a check-in from the live lecture and shows the room's answers: 58% correct."
              style={{
                border: "1px solid hsl(var(--landing-border))",
                backgroundColor: "hsl(var(--landing-surface))",
                boxShadow: "0 24px 80px -12px hsl(220 20% 12% / 0.08), 0 0 0 1px hsl(220 10% 92% / 0.4)",
              }}
            >
              {/* Live transcript */}
              <div className="px-5 py-4" style={{ borderBottom: "1px solid hsl(var(--landing-border))" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: "hsl(0 72% 55%)" }} />
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: "hsl(var(--landing-muted))" }}
                  >
                    Live
                  </span>
                  <span className="text-[11px] ml-auto" style={{ color: "hsl(var(--landing-muted))" }}>
                    14:22
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: "hsl(var(--landing-text))" }}>
                  "One rejects a true hypothesis, the other fails to reject a false one…"
                </p>
              </div>

              <div className="grid sm:grid-cols-[1.25fr_1px_1fr]">
                {/* Drafted check-in */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: "hsl(var(--landing-accent))" }}
                    >
                      Drafted check-in
                    </span>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                      style={{
                        backgroundColor: "hsl(var(--landing-accent) / 0.08)",
                        color: "hsl(var(--landing-accent))",
                      }}
                    >
                      MCQ
                    </span>
                  </div>
                  <p className="text-[13px] font-semibold mb-3" style={{ color: "hsl(var(--landing-text))" }}>
                    A Type II error occurs when you…
                  </p>
                  <div className="space-y-1.5">
                    {[
                      { label: "A", text: "Reject a true null" },
                      { label: "B", text: "Fail to reject a false null", correct: true },
                      { label: "C", text: "Accept the alternative" },
                    ].map((opt) => (
                      <div
                        key={opt.label}
                        className="flex items-center gap-2 p-2 rounded-lg text-[12px]"
                        style={{
                          border: `1px solid ${opt.correct ? "hsl(var(--landing-accent) / 0.35)" : "hsl(var(--landing-border))"}`,
                          backgroundColor: opt.correct ? "hsl(var(--landing-accent) / 0.04)" : "transparent",
                          color: "hsl(var(--landing-text))",
                        }}
                      >
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                          style={{
                            backgroundColor: opt.correct ? "hsl(var(--landing-accent))" : "hsl(var(--landing-border))",
                            color: opt.correct ? "white" : "hsl(var(--landing-muted))",
                          }}
                        >
                          {opt.label}
                        </span>
                        {opt.text}
                      </div>
                    ))}
                  </div>
                  <div
                    className="mt-3 w-full py-2 rounded-lg text-xs font-semibold text-white text-center"
                    style={{ backgroundColor: "hsl(var(--landing-accent))" }}
                  >
                    Send to Room →
                  </div>
                </div>

                <div className="hidden sm:block" style={{ backgroundColor: "hsl(var(--landing-border))" }} />

                {/* Room signal */}
                <div
                  className="p-5 flex flex-col justify-center border-t sm:border-t-0"
                  style={{ borderColor: "hsl(var(--landing-border))" }}
                >
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wider mb-3"
                    style={{ color: "hsl(var(--landing-muted))" }}
                  >
                    Room Signal
                  </span>
                  <div className="flex items-end gap-3 h-20 mb-3">
                    {[
                      { pct: 31, highlight: false },
                      { pct: 58, highlight: true },
                      { pct: 11, highlight: false },
                    ].map((bar, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <span
                          className="text-[11px] font-semibold"
                          style={{ color: bar.highlight ? "hsl(var(--landing-accent))" : "hsl(var(--landing-muted))" }}
                        >
                          {bar.pct}%
                        </span>
                        <div
                          className="w-full rounded-md"
                          style={{
                            height: `${bar.pct * 0.9}px`,
                            backgroundColor: bar.highlight ? "hsl(var(--landing-accent))" : "hsl(var(--landing-border))",
                            minHeight: "8px",
                          }}
                        />
                        <span className="text-[10px]" style={{ color: "hsl(var(--landing-muted))" }}>
                          {["A", "B", "C"][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div
                    className="rounded-lg p-2.5 text-[12px] leading-snug"
                    style={{ backgroundColor: "hsl(var(--landing-accent) / 0.05)", color: "hsl(var(--landing-text))" }}
                  >
                    <span className="font-semibold" style={{ color: "hsl(var(--landing-accent))" }}>
                      58% correct
                    </span>
                    <span style={{ color: "hsl(var(--landing-muted))" }}> · 45 responded</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════ HOW IT WORKS ═══════════ */}
        <section
          id="how-it-works"
          className="py-16 md:py-20 px-6"
          style={{ borderTop: "1px solid hsl(var(--landing-border))" }}
        >
          <div className="max-w-[1120px] mx-auto">
            <div className="max-w-2xl mx-auto text-center mb-10">
              <p className="landing-eyebrow mb-3">How It Works</p>
              <h2 className="landing-heading text-3xl md:text-4xl">Three steps. Zero prep.</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {[
                {
                  num: "1",
                  title: "Keep teaching",
                  body: "Lecture as usual. Edvana listens in the background.",
                },
                {
                  num: "2",
                  title: "Approve a check-in",
                  body: "Edvana drafts a question from what you just said. One tap to send or skip.",
                },
                {
                  num: "3",
                  title: "See who's lost",
                  body: "Responses land live, so you can re-explain now, not after the midterm.",
                },
              ].map((step) => (
                <div key={step.num} className="landing-card flex flex-col">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mb-4"
                    style={{
                      backgroundColor: "hsl(var(--landing-accent) / 0.1)",
                      color: "hsl(var(--landing-accent))",
                    }}
                  >
                    {step.num}
                  </span>
                  <h3 className="text-[17px] font-semibold mb-2" style={{ color: "hsl(var(--landing-text))" }}>
                    {step.title}
                  </h3>
                  <p className="text-[14px] leading-relaxed" style={{ color: "hsl(var(--landing-muted))" }}>
                    {step.body}
                  </p>
                </div>
              ))}
            </div>

            {/* Why it sticks — compact row */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: ShieldCheck, label: "You're always in control" },
                { icon: BookOpen, label: "Fits how you already teach" },
                { icon: Users, label: "Pilot in a single class" },
                { icon: Plug, label: "Low IT lift" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2.5 text-[13px] font-medium"
                  style={{ color: "hsl(var(--landing-text))" }}
                >
                  <Icon className="w-4 h-4 shrink-0" style={{ color: "hsl(var(--landing-accent))" }} aria-hidden="true" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════ WHY EDVANA IS DIFFERENT ═══════════ */}
        <section
          id="why-edvana"
          className="py-16 md:py-20 px-6"
          style={{ borderTop: "1px solid hsl(var(--landing-border))" }}
        >
          <div className="max-w-[1120px] mx-auto">
            <div className="max-w-2xl mx-auto text-center mb-10">
              <p className="landing-eyebrow mb-3">Why Edvana Is Different</p>
              <h2 className="landing-heading text-2xl md:text-3xl">
                Polls tell you who clicked.
                <br />
                Edvana tells you who understood.
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto">
              <div className="landing-card">
                <h3
                  className="text-[11px] font-semibold uppercase tracking-[0.15em] mb-4"
                  style={{ color: "hsl(var(--landing-muted))" }}
                >
                  Traditional polling tools
                </h3>
                <ul className="space-y-2.5">
                  {[
                    "Guess what to ask before class",
                    "Stop teaching to launch a poll",
                    "Data arrives after the moment",
                    "Find out on the exam",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[14px] leading-relaxed"
                      style={{ color: "hsl(var(--landing-muted))" }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full mt-[7px] shrink-0"
                        style={{ backgroundColor: "hsl(var(--landing-border))" }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="rounded-[0.875rem] p-7"
                style={{
                  border: "1px solid hsl(var(--landing-accent) / 0.25)",
                  backgroundColor: "hsl(var(--landing-accent) / 0.03)",
                }}
              >
                <h3
                  className="text-[11px] font-semibold uppercase tracking-[0.15em] mb-4"
                  style={{ color: "hsl(var(--landing-accent))" }}
                >
                  Edvana
                </h3>
                <ul className="space-y-2.5">
                  {[
                    "Questions from what you just said",
                    "Check-ins fit the lecture",
                    "Understanding in seconds",
                    "Fix confusion while it's fresh",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[14px] leading-relaxed"
                      style={{ color: "hsl(var(--landing-text))" }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full mt-[7px] shrink-0"
                        style={{ backgroundColor: "hsl(var(--landing-accent))" }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════ RESULTS + USE CASES ═══════════ */}
        <section
          id="results"
          className="py-16 md:py-20 px-6"
          style={{ borderTop: "1px solid hsl(var(--landing-border))" }}
        >
          <div className="max-w-[1120px] mx-auto">
            <div className="max-w-2xl mx-auto text-center mb-10">
              <p className="landing-eyebrow mb-3">Pilots in progress</p>
              <h2 className="landing-heading text-3xl md:text-4xl">Already running in live classes.</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto">
              {[
                {
                  stat: "78%",
                  title: "Intro to Writing",
                  meta: "Higher ed · 12 sessions",
                  quote: "\u201cFinally, a way to know if my students are following along.\u201d",
                },
                {
                  stat: "85%",
                  title: "Engineering Fundamentals",
                  meta: "STEM · 8 sessions",
                  quote: "\u201cQuick questions about what was said a few minutes ago. Keeps me focused!\u201d",
                },
              ].map((card) => (
                <div key={card.title} className="landing-card">
                  <div className="flex items-baseline gap-3 mb-1">
                    <span className="text-4xl font-bold" style={{ color: "hsl(var(--landing-accent))" }}>
                      {card.stat}
                    </span>
                    <span className="text-[12px]" style={{ color: "hsl(var(--landing-muted))" }}>
                      avg. response rate
                    </span>
                  </div>
                  <h3 className="text-[15px] font-semibold" style={{ color: "hsl(var(--landing-text))" }}>
                    {card.title}
                  </h3>
                  <p className="text-[12px] mb-4" style={{ color: "hsl(var(--landing-muted))" }}>
                    {card.meta}
                  </p>
                  <blockquote
                    className="text-[14px] leading-relaxed italic pl-4"
                    style={{
                      color: "hsl(var(--landing-text))",
                      borderLeft: "2px solid hsl(var(--landing-accent))",
                    }}
                  >
                    {card.quote}
                  </blockquote>
                </div>
              ))}
            </div>

            {/* Use cases */}
            <div id="use-cases" className="mt-10 text-center">
              <p className="landing-eyebrow mb-4">Built for</p>
              <ul className="flex flex-wrap justify-center gap-2.5">
                {["Higher Ed", "Clinical & Health", "Training & Certification", "Workshops & Cohorts"].map((tag) => (
                  <li
                    key={tag}
                    className="px-4 py-1.5 rounded-full text-[13px] font-medium"
                    style={{
                      border: "1px solid hsl(var(--landing-border))",
                      backgroundColor: "hsl(var(--landing-surface))",
                      color: "hsl(var(--landing-text))",
                    }}
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section
          id="demo"
          className="py-20 md:py-24 px-6"
          style={{ borderTop: "1px solid hsl(var(--landing-border))" }}
        >
          <div className="max-w-xl mx-auto text-center">
            <h2 className="landing-heading text-3xl md:text-4xl mb-5">Stop finding out on the exam.</h2>
            <p className="landing-subheading text-base mb-11">
              Book a short demo, or start a pilot in one class. See what real-time understanding looks like in your own
              room.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
              <button onClick={handleBookDemo} className="landing-cta px-8 py-3 text-[15px]">
                Book a Demo
              </button>
              <button onClick={handleStartPilot} className="landing-secondary-btn px-8 py-3 text-[15px]">
                Start a Pilot Conversation
              </button>
            </div>
            <p className="text-[12px]" style={{ color: "hsl(var(--landing-muted))" }}>
              Short demo. Clear workflow. No bloated setup.
            </p>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer
        className="py-14 px-6"
        style={{
          background: "hsl(var(--landing-surface))",
          borderTop: "1px solid hsl(var(--landing-border))",
        }}
      >
        <div className="max-w-[1120px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            {/* Product */}
            <div>
              <h4 className="text-[13px] font-semibold mb-4" style={{ color: "hsl(var(--landing-text))" }}>
                Product
              </h4>
              <ul className="space-y-2.5">
                {[
                  { label: "How It Works", id: "how-it-works" },
                  { label: "Why Edvana", id: "why-edvana" },
                  { label: "Use Cases", id: "use-cases" },
                  { label: "Results", id: "results" },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => scrollToSection(link.id)}
                      className="text-[13px] transition-colors duration-150 hover:opacity-80"
                      style={{ color: "hsl(var(--landing-muted))" }}
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sessions */}
            <div>
              <h4 className="text-[13px] font-semibold mb-4" style={{ color: "hsl(var(--landing-text))" }}>
                Sessions
              </h4>
              <ul className="space-y-2.5">
                {[
                  { label: "Book a Demo", action: handleBookDemo },
                  { label: "Start a Pilot", action: handleStartPilot },
                  { label: "Join Session", action: () => navigate("/join") },
                  { label: "Login", action: () => navigate("/auth") },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={link.action}
                      className="text-[13px] transition-colors duration-150 hover:opacity-80"
                      style={{ color: "hsl(var(--landing-muted))" }}
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-[13px] font-semibold mb-4" style={{ color: "hsl(var(--landing-text))" }}>
                Company
              </h4>
              <ul className="space-y-2.5">
                {[
                  { label: "About", action: () => navigate("/accessibility") },
                  { label: "Accessibility", action: () => navigate("/accessibility") },
                  { label: "Contact", action: handleContact },
                  { label: "Privacy", action: () => navigate("/privacy") },
                  { label: "Terms", action: () => navigate("/terms") },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={link.action}
                      className="text-[13px] transition-colors duration-150 hover:opacity-80"
                      style={{ color: "hsl(var(--landing-muted))" }}
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Brand */}
            <div>
              <p className="text-[13px] font-semibold mb-2" style={{ color: "hsl(var(--landing-text))" }}>
                Edvana is the copilot for live understanding.
              </p>
              <p className="text-[12px] leading-relaxed" style={{ color: "hsl(var(--landing-muted))" }}>
                Helping speakers see audience understanding in real time without breaking flow.
              </p>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-6" style={{ borderTop: "1px solid hsl(var(--landing-border))" }}>
            <p className="text-[11px]" style={{ color: "hsl(var(--landing-muted))" }}>
              © 2026 Edvana. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
