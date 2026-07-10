"use client";

import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Github,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Terminal,
  Shield,
  BrainCircuit,
  Server,
  Code2,
  Layers,
  GraduationCap,
  ChevronDown,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

/* ──────────────────── Animation helpers ──────────────────── */

function FadeIn({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.4, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function StaggerContainer({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.08 } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.4, 0.25, 1] } },
};

/* ──────────────────── Navigation ──────────────────── */

function Navigation() {
  const { scrollY } = useScroll();
  const bg = useTransform(scrollY, [0, 100], ["rgba(3,7,18,0)", "rgba(3,7,18,0.85)"]);
  const border = useTransform(scrollY, [0, 100], ["rgba(148,163,184,0)", "rgba(148,163,184,0.1)"]);

  const links = [
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Education", href: "#education" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <motion.nav
      style={{ background: bg, borderBottomColor: border }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b"
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <a href="#" className="text-lg font-semibold tracking-tight">
          <span className="gradient-text">ZD</span>
        </a>
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-300"
            >
              {l.label}
            </a>
          ))}
        </div>
        <a
          href="#contact"
          className="text-sm font-medium px-4 py-2 rounded-full border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 transition-all duration-300"
        >
          Get in Touch
        </a>
      </div>
    </motion.nav>
  );
}

/* ──────────────────── Hero Section ──────────────────── */

function HeroSection() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);
  const y = useTransform(scrollY, [0, 500], [0, 100]);
  const scale = useTransform(scrollY, [0, 500], [1, 0.95]);

  return (
    <motion.section
      style={{ opacity, y }}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: "url('/images/hero-bg.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
      </div>

      {/* Dot grid overlay */}
      <div className="absolute inset-0 dot-grid opacity-30 z-0" />

      {/* Radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px] z-0" />

      <motion.div style={{ scale }} className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        {/* Status badge */}
        <FadeIn delay={0.1}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 text-sm text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Available for opportunities
          </div>
        </FadeIn>

        {/* Name */}
        <FadeIn delay={0.2}>
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight mb-6">
            Zakaria
            <br />
            <span className="gradient-text">Didah</span>
          </h1>
        </FadeIn>

        {/* Tagline */}
        <FadeIn delay={0.35}>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Full-Stack Developer & Systems Engineer crafting{" "}
            <span className="text-emerald-400">secure</span>,{" "}
            <span className="text-cyan-400">scalable</span>, and{" "}
            <span className="text-violet-400">intelligent</span> applications.
          </p>
        </FadeIn>

        {/* CTA Buttons */}
        <FadeIn delay={0.5}>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="#projects"
              className="group px-8 py-3.5 rounded-full bg-emerald-500 text-gray-950 font-semibold text-sm hover:bg-emerald-400 transition-all duration-300 flex items-center gap-2"
            >
              View My Work
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
            <a
              href="#contact"
              className="px-8 py-3.5 rounded-full border border-white/10 text-sm font-medium hover:bg-white/5 transition-all duration-300"
            >
              Contact Me
            </a>
          </div>
        </FadeIn>

        {/* Social links */}
        <FadeIn delay={0.65}>
          <div className="flex justify-center gap-5 mt-12">
            {[
              { icon: Github, href: "https://github.com", label: "GitHub" },
              { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
              { icon: Mail, href: "mailto:zakariadidah@gmail.com", label: "Email" },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-muted-foreground hover:text-emerald-400 hover:border-emerald-500/20 transition-all duration-300"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </FadeIn>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <ChevronDown className="w-5 h-5 text-muted-foreground/50" />
      </motion.div>
    </motion.section>
  );
}

/* ──────────────────── About Section ──────────────────── */

function AboutSection() {
  const highlights = [
    { icon: Terminal, text: "Systems Programming" },
    { icon: Shield, text: "Cybersecurity" },
    { icon: BrainCircuit, text: "AI Solutions" },
    { icon: Server, text: "DevOps & Infrastructure" },
  ];

  return (
    <section id="about" className="relative py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <SectionLabel label="About" />
        <div className="grid lg:grid-cols-2 gap-16 items-center mt-12">
          {/* Avatar */}
          <FadeIn>
            <div className="relative flex justify-center">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80">
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-emerald-500/20 via-transparent to-cyan-500/20 blur-2xl" />
                <div className="relative w-full h-full rounded-3xl overflow-hidden animated-border">
                  <img
                    src="/images/avatar.png"
                    alt="Zakaria Didah"
                    className="w-full h-full object-cover rounded-3xl"
                  />
                </div>
                {/* Floating badges */}
                <div className="absolute -top-3 -right-3 px-3 py-1.5 rounded-full glass-card text-xs font-medium text-emerald-400 animate-float">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" /> 1337 Student
                  </span>
                </div>
                <div className="absolute -bottom-3 -left-3 px-3 py-1.5 rounded-full glass-card text-xs font-medium text-cyan-400 animate-float" style={{ animationDelay: "1.5s" }}>
                  <span className="flex items-center gap-1.5">
                    <Shield className="w-3 h-3" /> Google Certified
                  </span>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Text */}
          <div>
            <FadeIn delay={0.1}>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-6">
                Building the future,
                <br />
                <span className="gradient-text">one system at a time.</span>
              </h2>
            </FadeIn>
            <FadeIn delay={0.2}>
              <p className="text-muted-foreground leading-relaxed mb-4">
                I&apos;m a Full-Stack Developer and 1337 Coding School student, immersed in a rigorous
                peer-to-peer learning environment focused on systems programming, algorithmic
                challenges, and autonomous software engineering projects.
              </p>
            </FadeIn>
            <FadeIn delay={0.3}>
              <p className="text-muted-foreground leading-relaxed mb-8">
                From low-level C programs to modern React and NestJS applications, I bridge the gap
                between hardware and user experience. My passion lies in building secure, scalable
                systems and exploring the frontiers of AI integration and cybersecurity.
              </p>
            </FadeIn>
            <FadeIn delay={0.4}>
              <div className="grid grid-cols-2 gap-3">
                {highlights.map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl glass-card glass-card-hover transition-all duration-300"
                  >
                    <Icon className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-sm font-medium">{text}</span>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────── Skills Section ──────────────────── */

function SkillsSection() {
  const categories = [
    {
      title: "Languages",
      icon: Code2,
      skills: ["C", "C++", "Java", "Python", "Go", "TypeScript", "JavaScript", "Bash"],
    },
    {
      title: "Frontend",
      icon: Layers,
      skills: ["React 18", "Next.js", "Svelte", "Tailwind CSS", "Shadcn/UI", "Vite"],
    },
    {
      title: "Backend",
      icon: Server,
      skills: ["NestJS", "Prisma ORM", "Socket.io", "REST APIs", "Microservices", "Monorepos"],
    },
    {
      title: "DevOps & Tools",
      icon: Terminal,
      skills: ["Docker", "Linux", "Git", "AWS", "CI/CD", "Containerization"],
    },
    {
      title: "AI & Security",
      icon: BrainCircuit,
      skills: ["PyTorch", "Speech-to-Text", "Cybersecurity", "Network Security"],
    },
    {
      title: "Soft Skills",
      icon: Sparkles,
      skills: ["Leadership", "Team Management", "Problem-Solving", "P2P Collaboration"],
    },
  ];

  return (
    <section id="skills" className="relative py-32 px-6">
      {/* Background accent */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-emerald-500/3 rounded-full blur-[120px]" />
      <div className="absolute top-1/3 right-0 w-72 h-72 bg-cyan-500/3 rounded-full blur-[100px]" />

      <div className="max-w-6xl mx-auto relative z-10">
        <SectionLabel label="Skills" />
        <FadeIn delay={0.1}>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-12 mb-4">
            Tech Arsenal
          </h2>
          <p className="text-muted-foreground max-w-2xl mb-16">
            A versatile toolkit spanning from low-level systems programming to modern full-stack
            development, with growing expertise in AI and security.
          </p>
        </FadeIn>

        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <motion.div key={cat.title} variants={staggerItem}>
              <div className="glass-card glass-card-hover rounded-2xl p-6 transition-all duration-300 h-full">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <cat.icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="font-semibold text-lg">{cat.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cat.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 text-muted-foreground hover:text-emerald-400 hover:bg-emerald-500/10 transition-all duration-300 cursor-default border border-white/5"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

/* ──────────────────── Projects Section ──────────────────── */

function ProjectsSection() {
  const projects = [
    {
      title: "MediFlow",
      tagline: "AI-Driven Clinical Documentation",
      description:
        "Developed an AI-driven clinical documentation system in a TypeScript monorepo using npm workspaces. Built a NestJS backend with Prisma ORM, JWT auth, and real-time Socket.io messaging. Integrated Speech-to-Text AI to automate medical documentation workflows.",
      tech: ["NestJS", "React 18", "Prisma ORM", "MySQL", "Socket.io", "TypeScript"],
      accent: "emerald",
      icon: BrainCircuit,
    },
    {
      title: "Exatorrent",
      tagline: "High-Performance Torrent Streaming",
      description:
        "Built a high-performance torrent streaming platform utilizing Go for backend concurrency and Svelte for a lightweight responsive UI. Implemented custom streaming logic for real-time media playback before full download, optimizing throughput by 30%.",
      tech: ["Go", "Svelte", "WebSockets", "Docker", "AWS EC2"],
      accent: "cyan",
      icon: Server,
    },
    {
      title: "Taalime",
      tagline: "AI-Powered Adaptive Learning",
      description:
        "Developed an educational platform providing personalized, adaptive learning experiences using AI-driven tutoring tools. Architected data pipelines to track student progress and dynamically adjust content delivery based on performance metrics.",
      tech: ["Python", "React", "PyTorch", "Tailwind CSS"],
      accent: "violet",
      icon: Sparkles,
    },
    {
      title: "1337 Core Curriculum",
      tagline: "Systems Programming Foundations",
      description:
        "Engineered foundational systems including a custom UNIX shell, IRC server, and 3D graphics engines, adhering to strict memory management and performance constraints in C and C++98.",
      tech: ["C", "C++98", "Systems Architecture", "Unix"],
      accent: "amber",
      icon: Terminal,
    },
  ];

  const accentMap: Record<string, { border: string; bg: string; text: string; glow: string }> = {
    emerald: {
      border: "border-emerald-500/20",
      bg: "bg-emerald-500/10",
      text: "text-emerald-400",
      glow: "group-hover:shadow-emerald-500/5",
    },
    cyan: {
      border: "border-cyan-500/20",
      bg: "bg-cyan-500/10",
      text: "text-cyan-400",
      glow: "group-hover:shadow-cyan-500/5",
    },
    violet: {
      border: "border-violet-500/20",
      bg: "bg-violet-500/10",
      text: "text-violet-400",
      glow: "group-hover:shadow-violet-500/5",
    },
    amber: {
      border: "border-amber-500/20",
      bg: "bg-amber-500/10",
      text: "text-amber-400",
      glow: "group-hover:shadow-amber-500/5",
    },
  };

  return (
    <section id="projects" className="relative py-32 px-6">
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-500/3 rounded-full blur-[120px]" />

      <div className="max-w-6xl mx-auto relative z-10">
        <SectionLabel label="Projects" />
        <FadeIn delay={0.1}>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-12 mb-4">
            Featured Work
          </h2>
          <p className="text-muted-foreground max-w-2xl mb-16">
            A selection of projects showcasing full-stack development, systems programming, and
            AI integration.
          </p>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-6">
          {projects.map((project, i) => {
            const a = accentMap[project.accent];
            return (
              <FadeIn key={project.title} delay={0.15 * i}>
                <div
                  className={`group glass-card glass-card-hover rounded-2xl p-8 transition-all duration-500 h-full flex flex-col hover:shadow-2xl ${a.glow}`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl ${a.bg} flex items-center justify-center`}>
                        <project.icon className={`w-5 h-5 ${a.text}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{project.title}</h3>
                        <p className={`text-sm ${a.text} font-medium`}>{project.tagline}</p>
                      </div>
                    </div>
                    <ExternalLink className={`w-4 h-4 text-muted-foreground/50 group-hover:${a.text} transition-colors duration-300 mt-1`} />
                  </div>

                  {/* Description */}
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6 flex-1">
                    {project.description}
                  </p>

                  {/* Tech stack */}
                  <div className="flex flex-wrap gap-2">
                    {project.tech.map((t) => (
                      <span
                        key={t}
                        className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium ${a.bg} ${a.text} border ${a.border} opacity-80`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────── Education Section ──────────────────── */

function EducationSection() {
  const timeline = [
    {
      institution: "1337 Coding School — UM6P",
      location: "Ben Guerir, Morocco",
      period: "2024 – Present",
      degree: "Software Engineering Curriculum (Freshman)",
      description:
        "Immersed in a rigorous peer-to-peer learning environment focused on systems programming, algorithmic challenges, and autonomous software engineering projects. Part of the 42 Network.",
      active: true,
    },
    {
      institution: "Cadi Ayyad University",
      location: "Safi, Morocco",
      period: "2022 – 2024",
      degree: "Economics",
      description:
        "Studied Economics before pivoting to software engineering, bringing analytical thinking and a unique perspective to technical problem-solving.",
      active: false,
    },
  ];

  const certs = [
    {
      title: "Google Cybersecurity Professional Certificate V2",
      issuer: "Coursera",
    },
  ];

  return (
    <section id="education" className="relative py-32 px-6">
      <div className="absolute top-1/2 left-1/4 w-80 h-80 bg-cyan-500/3 rounded-full blur-[100px]" />

      <div className="max-w-6xl mx-auto relative z-10">
        <SectionLabel label="Education" />
        <FadeIn delay={0.1}>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-12 mb-4">
            Learning Journey
          </h2>
          <p className="text-muted-foreground max-w-2xl mb-16">
            A non-traditional path from economics to systems engineering, driven by curiosity and
            relentless self-improvement.
          </p>
        </FadeIn>

        {/* Timeline */}
        <div className="space-y-8 max-w-3xl">
          {timeline.map((item, i) => (
            <FadeIn key={item.institution} delay={0.15 * i}>
              <div className="relative pl-8 pb-8 border-l border-white/10 last:pb-0 group">
                {/* Timeline dot */}
                <div
                  className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full ${
                    item.active
                      ? "bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                      : "bg-muted-foreground/30"
                  }`}
                />

                <div className="glass-card glass-card-hover rounded-2xl p-6 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <h3 className="text-lg font-bold">{item.institution}</h3>
                    <span className="text-xs font-mono text-muted-foreground bg-white/5 px-3 py-1 rounded-full w-fit">
                      {item.period}
                    </span>
                  </div>
                  <p className="text-emerald-400 text-sm font-medium mb-1">{item.degree}</p>
                  <p className="text-muted-foreground text-xs mb-3 flex items-center gap-1.5">
                    <MapPin className="w-3 h-3" /> {item.location}
                  </p>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* Certifications */}
        <FadeIn delay={0.4}>
          <div className="mt-16">
            <h3 className="text-xl font-bold mb-6">Certifications</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {certs.map((cert) => (
                <div
                  key={cert.title}
                  className="glass-card glass-card-hover rounded-xl p-5 transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <GraduationCap className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{cert.title}</p>
                      <p className="text-xs text-muted-foreground">{cert.issuer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ──────────────────── Contact Section ──────────────────── */

function ContactSection() {
  const links = [
    { icon: Mail, label: "zakariadidah@gmail.com", href: "mailto:zakariadidah@gmail.com" },
    { icon: Phone, label: "+212 762397880", href: "tel:+212762397880" },
    { icon: Github, label: "GitHub", href: "https://github.com" },
    { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
  ];

  return (
    <section id="contact" className="relative py-32 px-6">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px]" />

      <div className="max-w-6xl mx-auto relative z-10">
        <SectionLabel label="Contact" />
        <FadeIn delay={0.1}>
          <div className="text-center mt-12 mb-16">
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight mb-6">
              Let&apos;s Build Something
              <br />
              <span className="gradient-text">Together.</span>
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              I&apos;m always open to discussing new projects, creative ideas, or opportunities to
              be part of something great.
            </p>
          </div>
        </FadeIn>

        <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto mb-16">
          {links.map(({ icon: Icon, label, href }) => (
            <motion.a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              variants={staggerItem}
              className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col items-center gap-3 text-center transition-all duration-300 group hover:-translate-y-1"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors duration-300">
                <Icon className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                {label}
              </span>
            </motion.a>
          ))}
        </StaggerContainer>

        <FadeIn delay={0.5}>
          <div className="text-center">
            <a
              href="mailto:zakariadidah@gmail.com"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-emerald-500 text-gray-950 font-semibold hover:bg-emerald-400 transition-all duration-300 text-sm"
            >
              <Mail className="w-4 h-4" />
              Send Me an Email
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ──────────────────── Footer ──────────────────── */

function Footer() {
  return (
    <footer className="border-t border-white/5 py-8 px-6 mt-auto">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Zakaria Didah. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">Built with</span>
          <div className="flex items-center gap-3 text-muted-foreground/50">
            <span className="text-xs font-mono">Next.js</span>
            <span className="text-xs">&middot;</span>
            <span className="text-xs font-mono">Tailwind</span>
            <span className="text-xs">&middot;</span>
            <span className="text-xs font-mono">Framer Motion</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ──────────────────── Shared: Section Label ──────────────────── */

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 max-w-[40px] bg-emerald-500/30" />
      <span className="text-xs font-mono font-medium text-emerald-400 uppercase tracking-[0.2em]">
        {label}
      </span>
    </div>
  );
}

/* ──────────────────── Page ──────────────────── */

export default function PortfolioPage() {
  return (
    <div className="min-h-screen flex flex-col noise-overlay relative">
      <Navigation />
      <main className="flex-1">
        <HeroSection />
        <div className="section-divider max-w-6xl mx-auto" />
        <AboutSection />
        <div className="section-divider max-w-6xl mx-auto" />
        <SkillsSection />
        <div className="section-divider max-w-6xl mx-auto" />
        <ProjectsSection />
        <div className="section-divider max-w-6xl mx-auto" />
        <EducationSection />
        <div className="section-divider max-w-6xl mx-auto" />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}