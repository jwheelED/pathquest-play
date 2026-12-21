import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Info, Mic, CheckCircle2, BarChart3, Mail, Phone } from "lucide-react";
import edvanaLogo from "@/assets/edvana-icon-logo.png";

interface TeamMember {
  name: string;
  role: string;
}

const TEAM: TeamMember[] = [
  { name: "Nigel Oommen", role: "Co-founder" },
  { name: "Johnathan Wheeler", role: "Co-founder" },
];

const STEPS = [
  {
    icon: Mic,
    title: "Listens to the lecture",
    desc: "Edvana transcribes the class live while the instructor teaches as usual.",
  },
  {
    icon: CheckCircle2,
    title: "Drafts a check-in",
    desc: "It writes a quick question from what was just said. The instructor approves or skips it.",
  },
  {
    icon: BarChart3,
    title: "Shows who's lost",
    desc: "Answers come back in seconds, so the instructor can re-explain before moving on.",
  },
];

const PILOTS = [
  { stat: "78%", label: "avg. response rate", context: "Intro to Writing · 12 sessions" },
  { stat: "85%", label: "avg. response rate", context: "Engineering Fundamentals · 8 sessions" },
];

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>About — Edvana</title>
        <meta
          name="description"
          content="Edvana shows instructors whether students understand while class is still happening, so they can adjust before the moment passes."
        />
        <link rel="canonical" href="https://edvana.dev/about" />
        <meta property="og:title" content="About — Edvana" />
        <meta property="og:description" content="Real-time visibility into student understanding." />
        <meta property="og:url" content="https://edvana.dev/about" />
      </Helmet>
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <img src={edvanaLogo} alt="Edvana home" className="h-8 cursor-pointer" onClick={() => navigate("/")} />
          <Button onClick={() => navigate("/")} variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            Back to Home
          </Button>
        </div>
      </header>

      <main id="main-content" className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <Info className="w-6 h-6 text-primary" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">About Edvana</h1>
        </div>

        <Card className="mb-10">
          <CardContent className="pt-6 space-y-3">
            <p className="text-lg font-semibold text-foreground">
              Instructors usually find out students were lost after the exam. We think that's too late.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Edvana gives instructors a live read on understanding during class, so they can fix confusion while
              it's still fresh.
            </p>
          </CardContent>
        </Card>

        <section aria-labelledby="how-heading" className="mb-10">
          <h2 id="how-heading" className="text-xl font-semibold text-foreground mb-4">
            What it does
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {STEPS.map(({ icon: Icon, title, desc }) => (
              <Card key={title}>
                <CardContent className="pt-6">
                  <Icon className="w-5 h-5 text-primary mb-3" aria-hidden="true" />
                  <h3 className="font-medium text-foreground mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="pilots-heading" className="mb-10">
          <h2 id="pilots-heading" className="text-xl font-semibold text-foreground mb-4">
            Where it's used
          </h2>
          <p className="text-muted-foreground mb-4">
            Edvana is running in active higher-ed pilots in writing and STEM courses.
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {PILOTS.map((p) => (
              <Card key={p.context}>
                <CardContent className="pt-6">
                  <p className="text-3xl font-bold text-primary">{p.stat}</p>
                  <p className="text-sm text-muted-foreground">{p.label}</p>
                  <p className="text-sm font-medium text-foreground mt-2">{p.context}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {TEAM.length > 0 && (
          <section aria-labelledby="team-heading" className="mb-10">
            <h2 id="team-heading" className="text-xl font-semibold text-foreground mb-4">
              Team
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {TEAM.map((m) => (
                <Card key={m.name}>
                  <CardContent className="pt-6">
                    <p className="font-medium text-foreground">{m.name}</p>
                    <p className="text-sm text-muted-foreground">{m.role}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="text-xl font-semibold text-foreground mb-4">
            Contact
          </h2>
          <Card>
            <CardContent className="pt-6 space-y-2 text-foreground">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" aria-hidden="true" />
                <a href="mailto:johnathan@edvana.dev" className="hover:underline">
                  johnathan@edvana.dev
                </a>
                <span className="text-muted-foreground">·</span>
                <a href="mailto:nigel@edvana.dev" className="hover:underline">
                  nigel@edvana.dev
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
                <a href="tel:+15167362517" className="hover:underline">
                  (516) 736-2517
                </a>
              </p>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="py-6 px-4 border-t border-border mt-12">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-muted-foreground">
          <span>&copy; 2026 Edvana</span>
          <span className="hidden sm:inline" aria-hidden="true">
            •
          </span>
          <button onClick={() => navigate("/privacy")} className="hover:text-foreground transition-colors">
            Privacy Policy
          </button>
          <span className="hidden sm:inline" aria-hidden="true">
            •
          </span>
          <button onClick={() => navigate("/terms")} className="hover:text-foreground transition-colors">
            Terms of Service
          </button>
          <span className="hidden sm:inline" aria-hidden="true">
            •
          </span>
          <button onClick={() => navigate("/accessibility")} className="hover:text-foreground transition-colors">
            Accessibility
          </button>
        </div>
      </footer>
    </div>
  );
};

export default About;
