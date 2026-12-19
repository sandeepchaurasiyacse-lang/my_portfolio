import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { track } from "@vercel/analytics";
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  X,
  Code2,
  Database,
  Globe2,
  BriefcaseBusiness,
  GraduationCap,
  Award,
  ExternalLink,
  FileDown,
  Sparkles,
  CheckCircle2,
  Terminal,
  Sun,
  Moon,
  Send,
  GitBranch,
  LoaderCircle,
  ChevronDown,
  ChevronUp,
  Clock3,
  Eye,
  Filter,
  ShieldCheck,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";
import "./styles.css";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:8000" : "")
).replace(/\/$/, "");
const GITHUB_USERNAME = "sandeepchaurasiyacse-lang";
const profile = {
  name: "Sandeep Chaurasiya",
  role: "Full-Stack Python Developer",
  location: "Gorakhpur, Uttar Pradesh, India",
  email: "sandeepchaurasiyacse@gmail.com",
  phone: "+91 9565071293",
  linkedin: "https://linkedin.com/in/sandeep-chaurasiya-075678347",
  github: "https://github.com/sandeepchaurasiyacse-lang",
};
const skillGroups = [
  {
    title: "Languages",
    icon: Code2,
    items: ["Python", "JavaScript (ES6+)", "HTML5", "CSS3"],
  },
  {
    title: "Frameworks",
    icon: Globe2,
    items: ["Django", "React.js", "Bootstrap"],
  },
  {
    title: "Backend & Database",
    icon: Database,
    items: ["Django ORM", "SQL", "SQLite", "REST APIs"],
  },
  {
    title: "Tools & Core",
    icon: Terminal,
    items: ["Git", "GitHub", "VS Code", "npm", "OOP", "DBMS"],
  },
];
const projects = [
  {
    number: "01",
    name: "File Tracking System",
    type: "Role-Based File Management App",
    description:
      "A full-stack Django application for managing users, departments and file movement. Includes separate Admin and Employee dashboards with file status, approvals, notifications and an activity log.",
    stack: ["Python", "Django", "SQLite", "Bootstrap"],
    live: "https://file-tracking-system-ye2r.onrender.com/",
    label: "Open live project",
    icon: "FTS",
    problem:
      "Paper-based or informal file movement makes it difficult to know who currently owns a file, what action is pending and where delays happen.",
    solution:
      "A role-based web application that centralizes file creation, assignment, department movement and status visibility for administrators and employees.",
    features: [
      "Admin and Employee dashboards",
      "Seven-table relational SQLite database",
      "File movement and status tracking",
      "Approval flow, notifications and activity history",
    ],
    architecture:
      "Browser UI → Django views (MVT) → Django ORM → SQLite database",
    learnings:
      "Designed relational data models, implemented authentication and role checks, and connected workflow state changes to clear user-facing status updates.",
  },
  {
    number: "02",
    name: "TruthLens",
    type: "AI-Powered Fact-Checking Web App",
    description:
      "A Django app where signed-in users submit claims and receive an AI-generated result with a confidence score, explanation and related news. Includes secure login, password reset and claim history.",
    stack: ["Python", "Django", "SQLite", "Bootstrap", "Gemini API", "NewsAPI"],
    live: "https://truthlens-2-pz1l.onrender.com",
    label: "Explore TruthLens",
    icon: "TL",
    problem:
      "People encounter claims online without an easy way to inspect supporting context or understand why a claim may be questionable.",
    solution:
      "A claim-analysis workflow that uses Gemini to produce an assessment and explanation, then surfaces related news context through NewsAPI.",
    features: [
      "Claim submission and analysis",
      "AI-generated assessment and confidence score",
      "Related news context via NewsAPI",
      "Secure login, password reset and claim history",
    ],
    architecture:
      "Browser UI → Django views → Gemini API + NewsAPI → SQLite history",
    learnings:
      "Integrated external APIs into a Django application, handled user-specific claim history and presented AI output with explanatory context.",
  },
];
const experience = {
  role: "Python / Django Intern",
  company: "Softpro India Computer Technologies Pvt. Ltd.",
  period: "June 2026 – July 2026",
  details: [
    "Completed a 45-day backend development internship through Buddha Institute of Technology, Gorakhpur.",
    "Gained hands-on experience with Python and Django.",
    "Scored A++ for applying Django ORM, authentication and MVT concepts and completing project work.",
  ],
};
const education = {
  degree: "B.Tech, Computer Science & Engineering",
  institute: "AKTU, Lucknow",
  period: "January 2023 – April 2027",
  result: "CGPA: 7.17 / 10 (up to 6th Semester)",
};
const achievements = [
  {
    title: "Google Gemini Student Ambassador",
    detail: "Selected for Google's official program to promote AI tools.",
    date: "December 2025",
  },
  {
    title: "HackIndia 2025",
    detail:
      "Placed in the Top 20 out of 95 teams as Team Bug Smasher, representing Buddha Institute of Technology.",
    date: "2025",
  },
  {
    title: "AI and Cybersecurity Awareness Certificate",
    detail: "AI for All program by MPIT-CoE and TCS Foundation, via TCS iON.",
    date: "April 2026",
  },
];
function logEvent(name, data = {}) {
  try {
    track(name, data);
  } catch {
    /* Analytics is optional in local development. */
  }
}
function SectionHeading({ eyebrow, title, text }) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}
function ThemeToggle() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("portfolio-theme") === "dark",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("portfolio-theme", dark ? "dark" : "light");
  }, [dark]);
  return (
    <button
      className="theme-toggle"
      onClick={() => setDark((v) => !v)}
      aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
      title="Toggle theme"
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
function SkillsDashboard() {
  const [active, setActive] = useState("All");
  const groups =
    active === "All"
      ? skillGroups
      : skillGroups.filter((g) => g.title === active);
  return (
    <>
      <div className="skill-filters" aria-label="Filter skill categories">
        <Filter size={15} />
        {["All", ...skillGroups.map((g) => g.title)].map((label) => (
          <button
            key={label}
            className={active === label ? "filter-chip active" : "filter-chip"}
            onClick={() => setActive(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="skills-grid skills-grid-enhanced">
        {groups.map(({ title, icon: Icon, items }, index) => (
          <article className="skill-card" key={title}>
            <div className="skill-card-top">
              <span className="skill-icon">
                <Icon size={21} />
              </span>
              <span className="skill-index">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3>{title}</h3>
            <div className="skill-tags">
              {items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <p className="skill-context">
              {title === "Languages"
                ? "Used to build application logic and responsive interfaces."
                : title === "Frameworks"
                  ? "Applied across full-stack projects and UI development."
                  : title === "Backend & Database"
                    ? "Used for data models, queries and application workflows."
                    : "Part of my everyday development toolkit and CS foundation."}
            </p>
          </article>
        ))}
      </div>
      <p className="skills-note">
        Skills are grouped by area rather than assigned percentage ratings.
      </p>
    </>
  );
}
function ProjectCaseStudy({ project }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <article className="project-card" key={project.number}>
      <div className="project-art">
        <div className="project-art-grid" />
        <div className="project-monogram">{project.icon}</div>
        <span className="project-art-label">PROJECT / {project.number}</span>
        <div className="project-art-corner">
          <ArrowUpRight size={22} />
        </div>
      </div>
      <div className="project-info">
        <div className="project-kicker">{project.type}</div>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <div className="project-tags">
          {project.stack.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="project-actions">
          <a
            className="text-link"
            href={project.live}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              logEvent("project_demo_click", { project: project.name })
            }
          >
            {project.label} <ExternalLink size={15} />
          </a>
          <button
            className="text-link case-toggle"
            onClick={() => {
              setExpanded((v) => !v);
              logEvent("project_case_study_toggle", { project: project.name });
            }}
          >
            {expanded ? "Hide case study" : "View case study"}{" "}
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>
        {expanded && (
          <div className="case-study">
            <div>
              <span>THE PROBLEM</span>
              <p>{project.problem}</p>
            </div>
            <div>
              <span>THE APPROACH</span>
              <p>{project.solution}</p>
            </div>
            <div>
              <span>KEY FEATURES</span>
              <ul>
                {project.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
            <div>
              <span>HIGH-LEVEL ARCHITECTURE</span>
              <code>{project.architecture}</code>
            </div>
            <div>
              <span>WHAT I LEARNED</span>
              <p>{project.learnings}</p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
function GitHubShowcase() {
  const [repos, setRepos] = useState([]),
    [events, setEvents] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`,
      ).then((r) => {
        if (!r.ok) throw new Error("GitHub repositories could not be loaded.");
        return r.json();
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=5`,
      ).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([repoData, eventData]) => {
        if (alive) {
          setRepos(Array.isArray(repoData) ? repoData : []);
          setEvents(Array.isArray(eventData) ? eventData : []);
          setError("");
        }
      })
      .catch((e) => {
        if (alive) setError(e.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);
  const eventLabel = (event) =>
    ({
      PushEvent: "Pushed code to",
      CreateEvent: "Created",
      PullRequestEvent: "Opened a pull request in",
      IssuesEvent: "Updated an issue in",
      WatchEvent: "Starred",
    })[event.type] || "Activity in";
  return (
    <section className="github-section section-wrap" id="github">
      <SectionHeading
        eyebrow="OPEN SOURCE & CODE"
        title="From my GitHub."
        text="A live snapshot of public repositories and recent public activity."
      />
      {loading ? (
        <p className="inline-state">
          <LoaderCircle className="spin" size={17} /> Loading GitHub data…
        </p>
      ) : error ? (
        <p className="inline-state">
          {error} You can still visit my{" "}
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub profile
          </a>
          .
        </p>
      ) : (
        <>
          <div className="github-stats">
            <div>
              <Github size={18} />
              <strong>{repos.length}</strong>
              <span>recent repositories</span>
            </div>
            <div>
              <GitBranch size={18} />
              <strong>{events.length}</strong>
              <span>recent public events</span>
            </div>
            <a
              className="button button-secondary"
              href={profile.github}
              target="_blank"
              rel="noreferrer"
            >
              View GitHub profile <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="repo-grid">
            {repos.map((repo) => (
              <a
                className="repo-card"
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                key={repo.id}
                onClick={() =>
                  logEvent("github_repo_click", { repo: repo.name })
                }
              >
                <div className="repo-title">
                  <Github size={17} />
                  <strong>{repo.name}</strong>
                  <ArrowUpRight size={14} />
                </div>
                <p>
                  {repo.description ||
                    "Public repository. Open it on GitHub to explore the source code."}
                </p>
                <div className="repo-meta">
                  {repo.language && <span>{repo.language}</span>}
                  <span>
                    <Eye size={13} /> {repo.stargazers_count} stars
                  </span>
                  <span>
                    <GitBranch size={13} /> {repo.forks_count} forks
                  </span>
                </div>
              </a>
            ))}
          </div>
          {events.length > 0 && (
            <div className="activity-strip">
              <h3>
                <Clock3 size={17} /> Recent public activity
              </h3>
              {events.slice(0, 4).map((event) => (
                <p key={event.id}>
                  <span className="activity-dot" />
                  {eventLabel(event)}{" "}
                  <a
                    href={`https://github.com/${event.repo.name}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {event.repo.name.split("/").pop()}
                  </a>
                </p>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
function ContactForm() {
  const [step, setStep] = useState("form"); // "form" | "otp" | "success"
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    hp_website: "", // Anti-spam honeypot
  });
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState("idle"); // "idle" | "sending" | "error" | "success"
  const [notice, setNotice] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Timer countdown for resending verification OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const update = (e) =>
    setForm((v) => ({ ...v, [e.target.name]: e.target.value }));

  // Step 1: Submit details and send 6-digit OTP to sender's email
  async function submitForm(e) {
    e.preventDefault();
    setStatus("idle");
    setNotice("");

    // 1. Strict Name validation (blocks ..... or ..)
    const trimmedName = form.name.trim();
    const nameLetters = (trimmedName.match(/[a-zA-Z]/g) || []).length;
    if (nameLetters < 2 || /^[\s\.\-_]+$/.test(trimmedName)) {
      setStatus("error");
      setNotice(
        "Please provide a valid name containing at least 2 letters (not only dots or symbols)."
      );
      return;
    }

    // 2. Strict Email validation
    const trimmedEmail = form.email.trim();
    if (trimmedEmail.includes("..")) {
      setStatus("error");
      setNotice("Email cannot contain consecutive dots (..).");
      return;
    }
    const emailParts = trimmedEmail.split("@");
    if (emailParts.length !== 2) {
      setStatus("error");
      setNotice("Please provide a valid email address with an @ symbol.");
      return;
    }
    const localPart = emailParts[0];
    if (localPart.startsWith(".") || localPart.endsWith(".")) {
      setStatus("error");
      setNotice("Email address cannot start or end with a dot before @.");
      return;
    }
    const localChars = (localPart.match(/[a-zA-Z0-9]/g) || []).length;
    if (localChars < 2) {
      setStatus("error");
      setNotice(
        "Email username must contain at least 2 letters or numbers (no .....@)."
      );
      return;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmedEmail)) {
      setStatus("error");
      setNotice(
        "Please provide a standard email address format (e.g. you@example.com)."
      );
      return;
    }

    // 3. Strict Subject validation
    const trimmedSubject = form.subject.trim();
    if ((trimmedSubject.match(/[a-zA-Z0-9]/g) || []).length < 2) {
      setStatus("error");
      setNotice("Please provide a meaningful subject line with actual words.");
      return;
    }

    // 4. Strict Message validation
    const trimmedMessage = form.message.trim();
    const messageWords = trimmedMessage.match(/[a-zA-Z0-9]{2,}/g) || [];
    if (trimmedMessage.length < 15 || messageWords.length < 3) {
      setStatus("error");
      setNotice(
        "Message must be at least 15 characters long and contain actual words (not only symbols or dots)."
      );
      return;
    }

    // 5. Anti-spam honeypot
    if (form.hp_website) {
      setStatus("error");
      setNotice("Spam submission detected.");
      return;
    }

    setStatus("sending");
    if (!API_BASE) {
      setStatus("error");
      setNotice(
        "The contact API is not configured yet. Please use the direct email link instead."
      );
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          hp_website: form.hp_website,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Could not send verification code.");

      if (data.sent) {
        // Email is already verified! Message was delivered directly without requiring a 2nd OTP.
        setStatus("success");
        setStep("success");
        setNotice(
          data.message ||
            "Thanks! Your message has been sent directly since your email is already verified."
        );
        setForm({ name: "", email: "", subject: "", message: "", hp_website: "" });
        setOtp("");
        logEvent("contact_form_already_verified_submit");
        return;
      }

      if (data.otp_required) {
        setStep("otp");
        setStatus("idle");
        setNotice(
          data.message ||
            `A 6-digit verification code was sent to ${trimmedEmail}.`
        );
        setResendCooldown(30);
      }
    } catch (err) {
      setStatus("error");
      setNotice(
        err.message || "Something went wrong. Please check your email or contact directly."
      );
    }
  }

  // Step 2: Verify 6-digit OTP code and deliver message to Sandeep
  async function submitOtp(e) {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setStatus("error");
      setNotice("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    setStatus("sending");
    setNotice("");

    try {
      const response = await fetch(`${API_BASE}/api/contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          email: form.email.trim(),
          otp: cleanOtp,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Verification failed.");

      setStatus("success");
      setStep("success");
      setNotice(
        data.message ||
          "Your email has been verified and your message was successfully delivered to Sandeep!"
      );
      setForm({ name: "", email: "", subject: "", message: "", hp_website: "" });
      setOtp("");
      logEvent("contact_form_verified_submit");
    } catch (err) {
      setStatus("error");
      setNotice(err.message || "Verification code is incorrect or has expired.");
    }
  }

  // Resend 6-digit OTP
  async function handleResend() {
    if (resendCooldown > 0 || status === "sending") return;
    setStatus("sending");
    setNotice("");

    try {
      const response = await fetch(`${API_BASE}/api/contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resend_otp",
          email: form.email.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Failed to resend code.");

      setStatus("idle");
      setNotice(data.message || "A fresh verification code was sent to your email.");
      setResendCooldown(45);
    } catch (err) {
      setStatus("error");
      setNotice(err.message || "Could not resend code. Please try again.");
    }
  }

  // Render Step 3: Success Screen
  if (step === "success") {
    return (
      <div className="contact-form">
        <div className="contact-success-state">
          <div className="success-icon-badge">
            <CheckCircle2 size={36} />
          </div>
          <h3>Message Delivered!</h3>
          <p>
            Your email address has been verified and your message was safely
            delivered to Sandeep Chaurasiya. He will get back to you shortly.
          </p>
          <button
            type="button"
            className="button button-primary"
            onClick={() => {
              setStep("form");
              setStatus("idle");
              setNotice("");
            }}
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  // Render Step 2: OTP Verification Screen
  if (step === "otp") {
    return (
      <div className="contact-form">
        <div className="otp-container">
          <div className="otp-header">
            <div className="otp-icon-badge">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h3>Verify your email</h3>
              <p className="otp-description">
                We sent a 6-digit verification code to <strong>{form.email}</strong>.
                Enter it below to confirm that your email is real and deliver your message.
              </p>
            </div>
          </div>

          <form onSubmit={submitOtp} className="otp-form-inner">
            <div className="otp-input-wrap">
              <label htmlFor="otp-input" className="otp-label">
                6-DIGIT VERIFICATION CODE
              </label>
              <input
                id="otp-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength="6"
                autoFocus
                placeholder="••••••"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="otp-input"
                required
              />
            </div>

            {notice && <div className={`form-notice ${status}`}>{notice}</div>}

            <div className="otp-actions">
              <button
                type="submit"
                className="button button-primary"
                disabled={status === "sending" || otp.length < 6}
              >
                {status === "sending" ? "Verifying…" : "Confirm & Send Message"}{" "}
                <CheckCircle2 size={16} />
              </button>

              <button
                type="button"
                className="button-link"
                onClick={handleResend}
                disabled={resendCooldown > 0 || status === "sending"}
              >
                <RotateCcw size={14} />
                {resendCooldown > 0
                  ? `Resend code (${resendCooldown}s)`
                  : "Resend code"}
              </button>

              <button
                type="button"
                className="button-link"
                onClick={() => {
                  setStep("form");
                  setStatus("idle");
                  setNotice("");
                }}
              >
                <ArrowLeft size={14} /> Edit message / change email
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Render Step 1: Contact Form
  return (
    <form className="contact-form" onSubmit={submitForm}>
      <h3>Send me a message</h3>

      {/* Anti-spam honeypot hidden from humans */}
      <div
        style={{ display: "none", position: "absolute", left: "-9999px" }}
        aria-hidden="true"
      >
        <label htmlFor="hp_website">Leave this field blank</label>
        <input
          id="hp_website"
          name="hp_website"
          type="text"
          value={form.hp_website}
          onChange={update}
          tabIndex="-1"
          autoComplete="off"
        />
      </div>

      <div className="form-row">
        <label>
          Your name
          <input
            name="name"
            value={form.name}
            onChange={update}
            required
            minLength="2"
            maxLength="50"
            pattern="^[a-zA-Z\s.'-]{2,50}$"
            title="Name must contain at least 2 letters and no special symbols."
            placeholder="Your name"
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            required
            maxLength="254"
            pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
            title="Please enter a valid email address without consecutive dots (..)."
            placeholder="you@example.com"
          />
        </label>
      </div>
      <label>
        Subject
        <input
          name="subject"
          value={form.subject}
          onChange={update}
          required
          minLength="2"
          maxLength="150"
          placeholder="Job opportunity / Project enquiry"
        />
      </label>
      <label>
        Message
        <textarea
          name="message"
          value={form.message}
          onChange={update}
          required
          minLength="15"
          maxLength="5000"
          rows="5"
          placeholder="Write your message (at least 15 characters)…"
        />
      </label>
      <div className="form-submit-row">
        <button
          className="button button-primary"
          type="submit"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Verifying email…" : "Send message"}{" "}
          <Send size={15} />
        </button>
        {notice && <span className={`form-notice ${status}`}>{notice}</span>}
      </div>
      <div className="contact-badge">
        <ShieldCheck size={14} /> Only active, verified email addresses can send messages (protects against fake inboxes).
      </div>
    </form>
  );
}
function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const nav = [
    ["About", "#about"],
    ["Skills", "#skills"],
    ["Projects", "#projects"],
    ["GitHub", "#github"],
    ["Experience", "#experience"],
    ["Education", "#education"],
    ["Contact", "#contact"],
  ];
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" onClick={closeMenu}>
          <span className="brand-mark">SC</span>
          <span>
            Sandeep Chaurasiya<span className="brand-dot"> </span>
          </span>
        </a>
        <div className="header-actions">
          <ThemeToggle />
          <button
            className="menu-toggle"
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          {nav.map(([label, href]) => (
            <a key={label} href={href} onClick={closeMenu}>
              {label}
            </a>
          ))}
          <a className="nav-cta" href="#contact" onClick={closeMenu}>
            Let's talk <ArrowUpRight size={15} />
          </a>
        </nav>
      </header>
      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="availability">
              <span className="availability-dot" /> Open to entry-level
              opportunities
            </div>
            <p className="hero-intro">HELLO, I'M</p>
            <h1>
              Sandeep
              <br />
              <span>Chaurasiya.</span>
            </h1>
            <h2>{profile.role}</h2>
            <p className="hero-description">
              I build practical web applications and AI-powered solutions with
              Python, Django and modern web technologies.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">
                Explore my work <ArrowUpRight size={17} />
              </a>
              <a
                className="button button-secondary"
                href="/Sandeep_Chaurasiya_Resume.pdf"
                download
                onClick={() => logEvent("resume_download")}
              >
                Download resume <FileDown size={17} />
              </a>
            </div>
            <div className="hero-socials">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <Github size={19} />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <Linkedin size={19} />
              </a>
              <a href={`mailto:${profile.email}`} aria-label="Email">
                <Mail size={19} />
              </a>
              <span className="social-line" />
              <span className="location">
                <MapPin size={15} /> {profile.location}
              </span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />
            <div className="code-window">
              <div className="window-top">
                <div className="window-dots">
                  <i />
                  <i />
                  <i />
                </div>
                <span>developer.py</span>
                <span className="window-lock">●</span>
              </div>
              <div className="code-content">
                <div>
                  <span className="line-no">01</span>
                  <span className="code-purple">class</span>{" "}
                  <span className="code-blue">Developer</span>:
                </div>
                <div>
                  <span className="line-no">02</span> name ={" "}
                  <span className="code-green">"Sandeep"</span>
                </div>
                <div>
                  <span className="line-no">03</span> focus ={" "}
                  <span className="code-green">"Full Stack"</span>
                </div>
                <div>
                  <span className="line-no">04</span> stack = [
                </div>
                <div>
                  <span className="line-no">05</span>{" "}
                  <span className="code-green">"Python"</span>,{" "}
                  <span className="code-green">"Django"</span>,
                </div>
                <div>
                  <span className="line-no">06</span>{" "}
                  <span className="code-green">"React"</span>,{" "}
                  <span className="code-green">"SQL"</span>
                </div>
                <div>
                  <span className="line-no">07</span> ]
                </div>
                <div>
                  <span className="line-no">08</span>{" "}
                  <span className="code-purple">def</span>{" "}
                  <span className="code-blue">build</span>(self):
                </div>
                <div>
                  <span className="line-no">09</span>{" "}
                  <span className="code-purple">return</span>{" "}
                  <span className="code-green">"Useful things."</span>
                  <span className="cursor">▍</span>
                </div>
              </div>
              <div className="window-status">
                <span>
                  <span className="status-dot" /> Ready to build
                </span>
                <span>UTF-8&nbsp;&nbsp; Python</span>
              </div>
            </div>
            <div className="floating-chip chip-python">
              <span>Py</span> Python
            </div>
            <div className="floating-chip chip-django">
              <span className="django-symbol">◆</span> Django
            </div>
            <div className="hero-visual-caption">
              <Sparkles size={15} /> Curious mind. Practical builder.
            </div>
          </div>
          <a className="scroll-cue" href="#about">
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown size={15} />
          </a>
        </section>
        <section className="about-section section-wrap" id="about">
          <SectionHeading
            eyebrow="A LITTLE ABOUT ME"
            title="Building with purpose."
            text="A developer focused on creating useful, reliable digital experiences."
          />
          <div className="about-grid">
            <div className="about-main">
              <p className="about-lead">
                I'm a Computer Science student and Full-Stack Python/Django
                developer who enjoys turning ideas into working applications.
              </p>
              <p>
                I've built and deployed projects ranging from role-based file
                management to an AI-powered fact-checking application. I enjoy
                working across backend logic, databases and user-facing
                features, and I'm looking for an opportunity to keep learning
                while contributing to real products.
              </p>
              <div className="about-facts">
                <div>
                  <strong>2027</strong>
                  <span>Graduation Year</span>
                </div>
                {/* <div>
                  <strong>2</strong>
                  <span>Featured projects</span>
                </div> */}
                <div>
                  <strong>A++</strong>
                  <span>Internship assessment</span>
                </div>
              </div>
            </div>
            <div className="about-side">
              <div className="side-icon">
                <BriefcaseBusiness size={22} />
              </div>
              <span className="side-label">CURRENT FOCUS</span>
              <h3>Full-stack development</h3>
              <p>Python · Django · React · SQL</p>
              <div className="side-divider" />
              <span className="side-label">AVAILABILITY</span>
              <h3>Entry-level roles</h3>
              <p>Open to relocation</p>
            </div>
          </div>
        </section>
        <section className="skills-section section-wrap" id="skills">
          <SectionHeading
            eyebrow="WHAT I WORK WITH"
            title="Technical skills."
            text="Explore the tools and technologies I've used across projects and learning."
          />
          <SkillsDashboard />
        </section>
        <section className="projects-section section-wrap" id="projects">
          <SectionHeading
            eyebrow="SELECTED WORK"
            title="Projects in practice."
            text="Explore the problem, approach, features and technical decisions behind each application."
          />
          <div className="projects-list">
            {projects.map((project) => (
              <ProjectCaseStudy project={project} key={project.number} />
            ))}
          </div>
          <p className="github-note">
            <Github size={19} /> More code and activity on{" "}
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={13} />
            </a>
          </p>
        </section>
        <GitHubShowcase />
        <section className="experience-section section-wrap" id="experience">
          <SectionHeading
            eyebrow="WHERE I'VE LEARNED"
            title="Experience."
            text="Hands-on experience building backend skills in a professional training environment."
          />
          <div className="timeline">
            <div className="timeline-marker">
              <BriefcaseBusiness size={19} />
            </div>
            <div className="timeline-content">
              <div className="timeline-meta">
                <span>{experience.period}</span>
                <span className="timeline-type">INTERNSHIP</span>
              </div>
              <h3>{experience.role}</h3>
              <h4>{experience.company}</h4>
              <ul>
                {experience.details.map((detail) => (
                  <li key={detail}>
                    <CheckCircle2 size={16} />
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        <section className="education-section section-wrap" id="education">
          <SectionHeading
            eyebrow="ACADEMIC BACKGROUND"
            title="Education & recognition."
            text="The foundations behind my technical journey."
          />
          <div className="education-grid">
            <article className="education-card">
              <div className="education-icon">
                <GraduationCap size={23} />
              </div>
              <span className="card-eyebrow">EDUCATION</span>
              <h3>{education.degree}</h3>
              <p>{education.institute}</p>
              <div className="education-bottom">
                <span>{education.period}</span>
                <strong>{education.result}</strong>
              </div>
            </article>
            <article className="achievement-card">
              <div className="education-icon">
                <Award size={23} />
              </div>
              <span className="card-eyebrow">
                ACHIEVEMENTS & CERTIFICATIONS
              </span>
              <div className="achievement-list">
                {achievements.map((item) => (
                  <div className="achievement-item" key={item.title}>
                    <div>
                      <h4>{item.title}</h4>
                      <p>{item.detail}</p>
                      <span>{item.date}</span>
                    </div>
                    <ArrowUpRight size={17} />
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>
        <section className="contact-section section-wrap" id="contact">
          <div className="contact-panel">
            <div className="contact-decoration decoration-one" />
            <div className="contact-decoration decoration-two" />
            <div className="contact-content">
              <span className="eyebrow eyebrow-light">LET'S CONNECT</span>
              <h2>
                Have an opportunity
                <br />
                or an idea?
              </h2>
              <p>
                I'm open to entry-level full-stack and backend opportunities.
                Feel free to get in touch.
              </p>
              <a
                className="button button-white"
                href={`mailto:${profile.email}`}
                onClick={() => logEvent("email_link_click")}
              >
                Say hello <ArrowUpRight size={17} />
              </a>
            </div>
            <div className="contact-details">
              <a href={`mailto:${profile.email}`}>
                <Mail size={18} />
                <span>{profile.email}</span>
                <ArrowUpRight size={15} />
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                <Linkedin size={18} />
                <span>LinkedIn profile</span>
                <ArrowUpRight size={15} />
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer">
                <Github size={18} />
                <span>GitHub profile</span>
                <ArrowUpRight size={15} />
              </a>
              <div>
                <MapPin size={18} />
                <span>{profile.location}</span>
              </div>
            </div>
          </div>
          <ContactForm />
        </section>
      </main>
      <footer className="footer section-wrap">
        <a className="brand" href="#home">
          <span className="brand-mark">SC</span>
          <span>
            Sandeep<span className="brand-dot">.</span>
          </span>
        </a>
        <p>
          Designed & built with care. © {new Date().getFullYear()} Sandeep
          Chaurasiya.
        </p>
        <a className="back-top" href="#home">
          Back to top <ArrowUpRight size={15} />
        </a>
      </footer>
      <Analytics />
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
