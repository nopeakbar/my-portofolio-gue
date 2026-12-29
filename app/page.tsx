"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from "@vercel/speed-insights/next";
import {
  Github,
  Linkedin,
  Instagram,
  Mail,
  FileText,
  ExternalLink,
  Briefcase,
  ChevronDown,
  ChevronUp,
  FolderGit2,
  ArrowUpRight,
  Copy,
  Check
} from 'lucide-react';

export default function Portfolio() {
  const [showAllExperiences, setShowAllExperiences] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);

  const handleCopyId = (id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => {
        setCopiedId(false);
      }, 2000);
    }
  };

  // Synchronize desktop sidebar scroll speed with user scroll near the bottom
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (sidebarRef.current && window.innerWidth >= 1024) {
            const sidebar = sidebarRef.current;
            const maxSidebarScroll = sidebar.scrollHeight - sidebar.clientHeight;

            if (maxSidebarScroll > 0) {
              const maxWindowScroll = document.documentElement.scrollHeight - window.innerHeight;
              if (maxWindowScroll > 0) {
                // Zone starts when nearing the bottom of the page (e.g. final 250px)
                const zoneHeight = Math.min(Math.max(maxSidebarScroll * 2.5, 250), maxWindowScroll);
                const zoneStart = maxWindowScroll - zoneHeight;

                if (window.scrollY <= zoneStart) {
                  sidebar.scrollTop = 0;
                } else if (window.scrollY >= maxWindowScroll) {
                  sidebar.scrollTop = maxSidebarScroll;
                } else {
                  const t = (window.scrollY - zoneStart) / zoneHeight;
                  // Smoothstep easing so it transitions gently without sudden jolt
                  const eased = t * t * (3 - 2 * t);
                  sidebar.scrollTop = eased * maxSidebarScroll;
                }
              }
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // ==========================================
  // 1. DATA SELECTED PROJECTS
  // ==========================================
  type ProjectItem = {
    title: string;
    category: string;
    company: string;
    companyAbbr: string;
    logo?: string;
    period: string;
    description: string;
    outcome: string;
    bullets: string[];
    tags: string[];
    link?: string;
    github?: string;
    publicationUrl?: string;
  };

  const selectedProjects: ProjectItem[] = [
    {
      title: "Anythink: Full-Stack Platform Migration",
      category: "System Modernization",
      company: "berijalan",
      companyAbbr: "BJ",
      logo: "/logo/berijalan.png",
      period: "Oct 2026 — Present",
      description: "Migrated Anythink, an established multi-tenant AI Workplace platform, from a legacy Laravel monolith into a decoupled Next.js and Express.js architecture.",
      outcome: "Modernized backend services to support low-latency token streaming while hardening zero-trust security boundaries to prevent cross-tenant data leakage.",
      bullets: [
        "Migrated monolithic PHP/Laravel backend services to a decoupled Express.js runtime, enabling high-throughput async processing and Server-Sent Events (SSE) token streaming.",
        "Rebuilt the frontend using Next.js App Router, introducing strict schema validation and isolated tenant contexts to safeguard enterprise knowledge assets.",
      ],
      tags: ["Next.js", "Express.js", "TypeScript", "Multi-Tenant RAG", "Enterprise Security", "PostgreSQL"],
      link: "https://berijalan.co.id/"
    },
    {
      title: "AI FinOps Gateway: Two-Tier Cost Optimizer",
      category: "AI Infrastructure & Inference Optimization",
      company: "berijalan Techno Center",
      companyAbbr: "BTC",
      logo: "/logo/berijalan.png",
      period: "Sep 2026 – Oct 2026",
      description: "Architected a dual-stage middleware gateway to aggressively minimize corporate LLM API operating expenditures across enterprise RAG knowledge bases.",
      outcome: "Eliminated 100% API cost on semantic hits, with 25% token reduction driving 30%+ inference cost savings.",
      bullets: [
        "Engineered Layer-1 Semantic Caching to intercept semantically identical user queries using cosine similarity matching, returning cached outputs in under 50ms.",
        "Integrated Layer-2 Microsoft LLMLingua-2 prompt compression to prune syntactic noise and redundant context tokens before dispatching calls to the LLM."
      ],
      tags: ["Microsoft LLMLingua-2", "Semantic Caching", "Vector Similarity", "Redis", "FinOps", "Node.js"]
    },
    {
      title: "Bandha: AI Financial & Cloud Ecosystem",
      category: "Full-Stack AI & Cloud Infrastructure",
      company: "Personal Project",
      companyAbbr: "BND",
      period: "Feb 2026 – Present",
      description: "Architected an end-to-end financial intelligence ecosystem powered by a Quad-LLM engine and deployed on containerized production cloud infrastructure.",
      outcome: "Containerized and automated zero-downtime CI/CD deployment on AWS EC2 t3.micro with heavily optimized memory footprint.",
      bullets: [
        "Constructed a multi-model backend orchestrating Gemini 2.5 Flash, Whisper v3, Llama 3.3, and GPT OSS 120b for automated receipt OCR and conversational analysis.",
        "Engineered automated infrastructure using Docker, Nginx reverse proxy, and GitHub Actions CI/CD pipeline on AWS EC2."
      ],
      tags: ["AWS EC2", "Docker", "Flutter", "Node.js", "CI/CD", "Nginx"],
      github: "https://github.com/nopeakbar/aws-personal-expese.git",
      link: "https://nopeakbar-bandha-live-demo.vercel.app/"
    },
    {
      title: "NVIDIA Stock Price Prediction (Bi-LSTM)",
      category: "Deep Learning & Time-Series Research",
      company: "Bachelor's Thesis (UPNYK)",
      companyAbbr: "UPN",
      logo: "/logo/logo-upn.png",
      period: "Feb 2026",
      description: "Investigated the quantitative impact of technical indicator features on stock market price prediction accuracy using recurrent deep learning algorithms.",
      outcome: "Evaluated 10 model variants to identify optimal window configurations, achieving 2.29% MAPE and 3.13 RMSE on test distributions.",
      bullets: [
        "Designed and trained Bidirectional Long Short-Term Memory (Bi-LSTM) networks over multi-year high-frequency financial datasets.",
        "Engineered an interactive validation dashboard in Next.js to benchmark baseline configurations against optimized multi-feature configurations."
      ],
      tags: ["Python", "Bi-LSTM", "TensorFlow", "Time-Series", "Next.js", "Financial ML"],
      github: "https://github.com/nopeakbar/stocks-prediction-thesis.git",
      link: "https://stocks-prediction-thesis-nopeakbar.vercel.app/",
      publicationUrl: "http://eprints.upnyk.ac.id/47375/"
    }
  ];

  // ==========================================
  // 2. DATA EXPERIENCE
  // ==========================================
  type BulletPoint = {
    title: string;
    desc: string;
  };

  type RoleTimelineItem = {
    role: string;
    type?: string;
    period: string;
    active?: boolean;
  };

  type ExperienceItem = {
    role: string;
    company: string;
    companySubtitle?: string;
    companyUrl?: string;
    period: string;
    location: string;
    logo: string; // path ke public/logo/
    logoClassName?: string;
    scope: string;
    bullets: BulletPoint[];
    rolesTimeline?: RoleTimelineItem[];
    actionLink?: {
      label: string;
      href: string;
    };
  };

  const experiences: ExperienceItem[] = [
    {
      role: "Fullstack Developer",
      company: "berijalan",
      companySubtitle: "PT Cipta Sedaya Digital Indonesia (CSDI)",
      companyUrl: "https://berijalan.co.id/",
      period: "Jul 2026 — Present",
      location: "Yogyakarta, Indonesia",
      logo: "/logo/berijalan.png",
      rolesTimeline: [
        {
          role: "Freelance",
          period: "Oct 2026 — Present",
          active: true
        },
        {
          role: "Internship",
          type: "Bootcamp Batch 18",
          period: "Jul 2026 — Oct 2026",
          active: false
        }
      ],
      scope: "Contributing to the full-stack modernization and architectural security hardening of Anythink (Astra Credit Companies), while previously engineering cost-efficient generative AI middleware during the enterprise bootcamp track.",
      bullets: [
        {
          title: "Legacy Workflow Migration (Anyflow 2.0)",
          desc: "Migrated 16 legacy Laravel Board Approval APIs into a standalone Fastify v5 + Kysely service over isolated PostgreSQL tables (trn_board_*), reaching 1,858 req/s vs 132 req/s (~14.1×) and 5× lower idle RAM versus Spring Boot JPA with zero frontend rewrites."
        },
        {
          title: "Full-Stack Modernization",
          desc: "Migrated legacy monolithic Laravel services into an Express.js backend and Next.js client, enabling high-throughput async processing and Server-Sent Events (SSE) token streaming."
        },
        {
          title: "Inference Cost Optimizer",
          desc: "Architected a Two-Tier Optimization Engine for corporate RAG, combining Layer-1 Semantic Caching (saving 100% API cost on hits) with Layer-2 Microsoft LLMLingua-2 prompt compression (25% token reduction, driving 30%+ inference cost savings)."
        },
        {
          title: "Tenant Data Boundary",
          desc: "Enforced strict schema validation and multi-tenant isolation contexts in the application layer to completely eliminate cross-tenant document and vector data leakage."
        },
        {
          title: "Security Hardening",
          desc: "Re-architected authentication using zero-trust stateless tokens, strict CORS policies, and role-based access control (RBAC) to meet enterprise compliance."
        },
        {
          title: "Progressive Excellence",
          desc: "Received the Best Progressive Developer award among Bootcamp Batch 18 cohort participants for shipping viable, production-focused engineering improvements."
        }
      ]
    },
    {
      role: "Co-Founder & Software Engineer",
      company: "KickOff Studio",
      companySubtitle: "Entrepreneurship",
      companyUrl: "https://www.kickoffstudio.online/",
      period: "May 2026 — Present",
      location: "Yogyakarta, Indonesia",
      logo: "/logo/kickoffstudio.png",
      scope: "Directing full-stack web architecture, administrative transaction automation, and domain communication infrastructure for an on-demand merchandise e-commerce venture.",
      bullets: [
        {
          title: "Full-Stack Web Architecture",
          desc: "Engineered an end-to-end custom merchandise ordering platform using Next.js App Router and Tailwind CSS, featuring interactive preview customizers."
        },
        {
          title: "Internal Admin & Billing Automation",
          desc: "Built a dedicated administrative back-office portal integrated with Google Sheets API to automate customer invoice and receipt (nota) generation, eliminating manual billing friction."
        },
        {
          title: "Domain Infrastructure & Email Routing",
          desc: "Configured Cloudflare Email Routing for @kickoffstudio.online forwarding to central mailboxes, establishing a professional corporate communication channel with zero email hosting overhead."
        }
      ]
    },
    {
      role: "AI Trainer",
      company: "Outlier.ai",
      companySubtitle: "Freelance",
      companyUrl: "https://outlier.ai/",
      period: "Jul 2026 — Present",
      location: "Remote, United States",
      logo: "/logo/outlierai.svg",
      scope: "Conducting systematic evaluation and calibration on frontier generative multimodal and voice AI models for safety and logical reasoning.",
      bullets: [
        {
          title: "Model Alignment & RLHF",
          desc: "Performed rigorous pairwise quality evaluations and adversarial stress tests to optimize RLHF datasets for next-gen conversational models."
        },
        {
          title: "Instruction & Logic Verification",
          desc: "Audited complex instruction adherence, step-by-step reasoning veracity, and hallucination containment across technical domains."
        }
      ]
    },
    {
      role: "Frontend Developer Intern",
      company: 'LPPM UPN "Veteran" Yogyakarta',
      companySubtitle: "Internship",
      companyUrl: "https://lppm.upnyk.ac.id/id",
      period: "Feb 2025 — Apr 2025",
      location: "Yogyakarta, Indonesia",
      logo: "/logo/upn.png",
      logoClassName: "h-[34px] sm:h-[41px] max-h-[41px] w-auto max-w-[75px] sm:max-w-[120px] object-contain object-right rounded-sm",
      scope: "Digitized institutional publication workflows across UPN \"Veteran\" Yogyakarta, centralizing campus-wide ISBN submissions into a single integrated administrative web platform.",
      bullets: [
        {
          title: "Campus-Wide Workflow Digitization",
          desc: "Engineered the administrative web interface and integrated relational database pipelines using PHP, JavaScript, and MySQL, replacing manual paper filing with a centralized validation system."
        },
        {
          title: "Institutional-Scale Adoption",
          desc: "Spearheaded the platform rollout adopted university-wide by faculty researchers (dosen), students, and administrative staff (tendik) across all faculties to streamline academic publishing validation."
        }
      ],
      actionLink: {
        label: "Published Paper (RSF ICSRD-2025)",
        href: "https://proceeding.researchsynergypress.com/index.php/cset/article/view/1007"
      }
    }
  ];

  return (
    <div className="bg-[#FAFAFA] text-[#18181B] selection:bg-zinc-200 selection:text-zinc-900 font-sans antialiased min-h-screen">
      <Analytics />
      <SpeedInsights />

      <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="lg:flex lg:justify-between lg:gap-16">

          {/* ======================================================== */}
          {/* STICKY SIDEBAR / PERSONAL HEADER (DESKTOP)               */}
          {/* ======================================================== */}
          <header ref={sidebarRef} className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:max-h-screen lg:w-5/12 lg:flex-col lg:justify-between lg:py-12 xl:py-16 py-12 lg:overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div>
              {/* Status Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/80 mb-5 xl:mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Open to Opportunities</span>
              </div>

              {/* Identity & Core Role */}
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 font-sans">
                Noveanto Nur Akbar
              </h1>
              <h2 className="mt-2.5 sm:mt-3 text-lg sm:text-xl font-medium text-zinc-600 tracking-tight">
                AI & Software Engineer
              </h2>

              {/* Bio */}
              <div className="mt-4 xl:mt-6 space-y-2.5 xl:space-y-3 text-sm leading-relaxed text-zinc-600 max-w-sm">
                <p>
                  I am an <span className="text-zinc-900 font-medium">AI & Software Engineer</span> bridging intelligent models with production-grade web applications, with a strong focus on enterprise RAG systems, inference cost optimization, and secure data infrastructure.
                </p>
                <p>
                  Most recently at <span className="text-zinc-900 font-medium">berijalan</span>, I&apos;ve been contributing to Anythink, an enterprise AI workplace built for <span className="text-zinc-900 font-medium">Astra Credit Companies (ACC)</span>. My focus centers on full-stack migration using Next.js and Express.js, alongside engineering <span className="text-zinc-900 font-medium">two-tier caching pipelines</span> to eliminate redundant LLM token expenses. Beyond retrieval engines, I actively explore defensive data architectures (including <span className="text-zinc-900 font-medium">PII masking, Text-to-SQL, and AST firewalls</span>) and containerized cloud backends.
                </p>
              </div>

              {/* Quick Action Buttons */}
              <div className="mt-5 xl:mt-6 flex items-center gap-3">
                <a
                  href="/Noveanto_Nur_Akbar_CV_Public.pdf"
                  target="_blank"
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg shadow-sm transition duration-150"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Download CV
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-300 rounded-lg transition duration-150"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Me
                </a>
              </div>

              {/* Quick Navigation Links */}
              <nav aria-label="In-page jump links" className="hidden lg:block mt-6 xl:mt-10">
                <ul className="space-y-2.5 xl:space-y-3.5">
                  <li>
                    <a className="group flex items-center py-1" href="#experience">
                      <span className="mr-3 h-[1px] w-6 bg-zinc-300 transition-all duration-300 group-hover:w-9 group-hover:bg-zinc-950"></span>
                      <span className="text-xs font-mono tracking-widest uppercase text-zinc-500 group-hover:text-zinc-950 font-medium">
                        01 // Experience
                      </span>
                    </a>
                  </li>
                  <li>
                    <a className="group flex items-center py-1" href="#selected-work">
                      <span className="mr-3 h-[1px] w-6 bg-zinc-300 transition-all duration-300 group-hover:w-9 group-hover:bg-zinc-950"></span>
                      <span className="text-xs font-mono tracking-widest uppercase text-zinc-500 group-hover:text-zinc-950 font-medium">
                        02 // Selected Work
                      </span>
                    </a>
                  </li>
                  <li>
                    <a className="group flex items-center py-1" href="#writing">
                      <span className="mr-3 h-[1px] w-6 bg-zinc-300 transition-all duration-300 group-hover:w-9 group-hover:bg-zinc-950"></span>
                      <span className="text-xs font-mono tracking-widest uppercase text-zinc-500 group-hover:text-zinc-950 font-medium">
                        03 // Writing
                      </span>
                    </a>
                  </li>
                  <li>
                    <a className="group flex items-center py-1" href="#credentials">
                      <span className="mr-3 h-[1px] w-6 bg-zinc-300 transition-all duration-300 group-hover:w-9 group-hover:bg-zinc-950"></span>
                      <span className="text-xs font-mono tracking-widest uppercase text-zinc-500 group-hover:text-zinc-950 font-medium">
                        04 // Credentials
                      </span>
                    </a>
                  </li>
                  <li>
                    <a className="group flex items-center py-1" href="#contact">
                      <span className="mr-3 h-[1px] w-6 bg-zinc-300 transition-all duration-300 group-hover:w-9 group-hover:bg-zinc-950"></span>
                      <span className="text-xs font-mono tracking-widest uppercase text-zinc-500 group-hover:text-zinc-950 font-medium">
                        05 // Get In Touch
                      </span>
                    </a>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Social Media Connect */}
            <div className="mt-8 lg:mt-6 xl:mt-10 flex items-center gap-5 text-zinc-400">
              <a
                aria-label="GitHub Profile"
                className="hover:text-zinc-900 transition-colors"
                href="https://github.com/nopeakbar"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                aria-label="LinkedIn Profile"
                className="hover:text-zinc-900 transition-colors"
                href="https://www.linkedin.com/in/noveanto-nur-akbar/"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                aria-label="Medium Profile"
                className="hover:text-zinc-900 transition-colors"
                href="https://medium.com/@nopeakbar"
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg
                  className="w-5 h-5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
                </svg>
              </a>
              <a
                aria-label="Instagram Profile"
                className="hover:text-zinc-900 transition-colors"
                href="https://www.instagram.com/nopeakbar/"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                aria-label="Email Noveanto Nur Akbar"
                className="hover:text-zinc-900 transition-colors"
                href="mailto:nopeakbar@gmail.com"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </header>

          {/* ======================================================== */}
          {/* MAIN STREAM CONTENT AREA (RIGHT SIDE)                    */}
          {/* ======================================================== */}
          <main className="lg:w-7/12 lg:py-24 pb-24 space-y-24">

            {/* SECTION: EXPERIENCE (AUTHENTIC ENGINEERING LOG STYLE) */}
            <section className="scroll-mt-24" id="experience">
              <div className="flex items-center gap-3 mb-8">
                <span className="h-4 w-1 bg-zinc-900 rounded-full"></span>
                <h2 className="text-xs font-mono font-semibold uppercase tracking-widest text-zinc-500">
                  Experience
                </h2>
              </div>

              <div className="space-y-6">
                {experiences.map((exp, index) => (
                  <article
                    key={index}
                    className="bg-white border border-zinc-200/90 rounded-xl p-6 sm:p-7 shadow-sm hover:border-zinc-300 transition-all duration-200"
                  >
                    {/* Header Bersih & Responsif: Kiri Identitas Peran / Perusahaan, Kanan Logo (Selalu Top-Right) */}
                    <div className="flex items-start justify-between gap-3 sm:gap-4 pb-4 mb-4 border-b border-zinc-100">
                      <div className="flex-1 min-w-0 pr-1 sm:pr-0">
                        {/* 1. Main Role Title (Role-First di Atas untuk Semua Experience) */}
                        <h3 className="text-base sm:text-xl font-bold text-zinc-950 tracking-tight leading-snug">
                          {exp.role}
                        </h3>

                        {/* 2. Company & Subtitle Meta Row */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-zinc-500">
                          {exp.companyUrl ? (
                            <a
                              href={exp.companyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-zinc-800 hover:text-zinc-950 hover:underline transition-all duration-150"
                            >
                              {exp.company}
                            </a>
                          ) : (
                            <span className="font-semibold text-zinc-800">
                              {exp.company}
                            </span>
                          )}
                          {exp.companySubtitle && (
                            <>
                              <span>·</span>
                              <span className="text-zinc-400">
                                {exp.companySubtitle}
                              </span>
                            </>
                          )}
                        </div>

                        {/* 3. Mobile Period & Location */}
                        <div className="sm:hidden mt-1 text-[11px] font-mono text-zinc-400 flex items-center gap-1.5 flex-wrap">
                          <span>{exp.period}</span>
                          <span>·</span>
                          <span>{exp.location}</span>
                        </div>

                        {/* 4. Compact Roles Timeline (Tanpa Kotak) */}
                        {exp.rolesTimeline && (
                          <div className="mt-2.5 space-y-1.5">
                            {exp.rolesTimeline.map((item, rIdx) => (
                              <div key={rIdx} className="flex flex-wrap items-center gap-2 text-xs">
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    item.active
                                      ? "bg-zinc-900"
                                      : "bg-zinc-400"
                                  }`}
                                />
                                <span className={`font-semibold ${item.active ? "text-zinc-900" : "text-zinc-700"}`}>
                                  {item.role}
                                </span>
                                {item.type && (
                                  <>
                                    <span className="text-zinc-300 select-none">·</span>
                                    <span className="text-zinc-600 font-normal">
                                      {item.type}
                                    </span>
                                  </>
                                )}
                                <span className="font-mono text-zinc-400 text-[11px]">
                                  ({item.period})
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Right: Logo (Pinned Top-Right di Mobile & Desktop) + Desktop Timeline */}
                      <div className="shrink-0 flex flex-col items-end gap-1 sm:gap-1.5 pt-0.5">
                        {exp.logo && (
                          exp.companyUrl ? (
                            <a
                              href={exp.companyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:opacity-80 transition-opacity"
                              title={`Visit ${exp.company}`}
                            >
                              <img
                                src={exp.logo}
                                alt={exp.company}
                                className={exp.logoClassName || "h-5 sm:h-6 max-h-6 w-auto max-w-[75px] sm:max-w-[120px] object-contain object-right rounded-sm"}
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = "none";
                                }}
                              />
                            </a>
                          ) : (
                            <img
                              src={exp.logo}
                              alt={exp.company}
                              className={exp.logoClassName || "h-5 sm:h-6 max-h-6 w-auto max-w-[75px] sm:max-w-[120px] object-contain object-right rounded-sm"}
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = "none";
                              }}
                            />
                          )
                        )}
                        <div className="hidden sm:block text-right">
                          <span className="text-xs font-mono font-medium text-zinc-700 block">
                            {exp.period}
                          </span>
                          <span className="text-[11px] text-zinc-400 block">
                            {exp.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Scope / Context (Unified Single Description) */}
                    <p className="text-sm leading-relaxed text-zinc-600 mb-4">
                      {exp.scope}
                    </p>

                    {/* Key Deliverables with Lead-ins (Standar Senior Tech) */}
                    <div className="space-y-3 text-xs sm:text-sm text-zinc-600">
                      {exp.bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2.5">
                          <span className="text-zinc-400 font-mono text-sm leading-none mt-0.5 select-none">•</span>
                          <p className="leading-relaxed">
                            <strong className="text-zinc-900 font-medium">{bullet.title}:</strong> {bullet.desc}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Optional Action / Paper Link */}
                    {exp.actionLink && (
                      <div className="mt-4 pt-1">
                        <a
                          href={exp.actionLink.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-200 hover:border-zinc-300 transition-colors shadow-2xs group/link"
                        >
                          <FileText className="w-3.5 h-3.5 text-zinc-400 group-hover/link:text-zinc-700" />
                          <span>{exp.actionLink.label}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover/link:text-zinc-700 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                        </a>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* SECTION 2: SELECTED WORK (GRID 2 KOLOM IDENTIK DENGAN GHOZY) */}
            <section className="scroll-mt-24" id="selected-work">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-4 w-1 bg-zinc-900 rounded-full"></span>
                <h2 className="text-xs font-mono font-semibold uppercase tracking-widest text-zinc-500">
                  Selected Work
                </h2>
              </div>
              
              <div className="mb-6">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                  Products and Systems With Measurable Outcomes
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* CARD 1: ANYFLOW BOARD API MIGRATION */}
                <article className="group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <Link
                          href="/projects/anyflow-board-service"
                          className="hover:underline focus:outline-none"
                        >
                          Anyflow Board API{" "}
                          <span className="whitespace-nowrap">
                            Migration
                            <span className="inline-block ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                          </span>
                        </Link>
                      </h4>
                      <div className="shrink-0 flex flex-col items-end gap-1 pt-0.5">
                        <div className="h-6 flex items-center justify-end">
                          <img
                            src="/logo/anyflow.png"
                            alt="Anyflow"
                            title="Anyflow (berijalan)"
                            className="h-4 sm:h-[19px] w-auto max-w-[88px] object-contain object-right opacity-90 group-hover:opacity-100 transition-opacity"
                          />
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400 block whitespace-nowrap">Nov–Dec 2026</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      BACKEND MIGRATION &amp; API SECURITY
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-3">
                      Migrated 16 legacy Laravel Board Approval endpoints into an isolated Fastify v5 + Kysely service with zero frontend code changes.
                    </p>

                    <p className="text-xs sm:text-sm font-medium text-zinc-900 leading-relaxed">
                      Hit 1,858 req/s vs 132 req/s (~14.1×) and 5× lower idle RAM against Spring Boot JPA in local PG 16 benchmarks.
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed">
                    Fastify v5 · TypeScript · Kysely · PostgreSQL · Redis Lua · MinIO/S3
                  </div>
                </article>

                {/* CARD 2: ANYTHINK MIGRATION */}
                <article className="group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    {/* Top Header: Title & Company/Date */}
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <Link
                          href="/projects/anythink"
                          className="hover:underline focus:outline-none"
                        >
                          Anythink Full-Stack{" "}
                          <span className="whitespace-nowrap">
                            Migration
                            <span className="inline-block ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                          </span>
                        </Link>
                      </h4>
                      <div className="shrink-0 flex flex-col items-end gap-1 pt-0.5">
                        <div className="h-6 flex items-center justify-end">
                          <img
                            src="/logo/anythink.svg"
                            alt="Anythink"
                            title="Anythink (berijalan)"
                            className="h-5 sm:h-[23px] w-auto max-w-[100px] object-contain object-right opacity-90 group-hover:opacity-100 transition-opacity"
                          />
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400 block whitespace-nowrap">Oct 2026</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      FULL-STACK & SYSTEM MIGRATION
                    </span>

                    {/* 1 Sentence Description */}
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-3">
                      Decoupled monolithic Laravel services into an Express.js runtime and Next.js interface.
                    </p>

                    {/* Measurable Outcome */}
                    <p className="text-xs sm:text-sm font-medium text-zinc-900 leading-relaxed">
                      Hardened zero-trust tenant boundaries and enabled low-latency SSE streaming.
                    </p>
                  </div>

                  {/* Tech Stack Footer (Inline Dot Separator) */}
                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed flex items-center justify-between">
                    <span>Next.js · Express.js · Multi-Tenant RAG · TypeScript · PostgreSQL</span>
                  </div>
                </article>

                {/* CARD 2: AI FINOPS GATEWAY */}
                <article className="group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <Link
                          href="/projects/ai-finops"
                          className="hover:underline focus:outline-none"
                        >
                          AI FinOps Gateway
                          <span className="inline-block ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                        </Link>
                      </h4>
                      <div className="shrink-0 flex flex-col items-end gap-1 pt-0.5">
                        <div className="h-4 flex items-center justify-end">
                          <img
                            src="/logo/berijalan.png"
                            alt="berijalan"
                            title="berijalan"
                            className="h-3.5 sm:h-4 w-auto max-w-[82px] object-contain object-right opacity-85 group-hover:opacity-100 transition-opacity"
                          />
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400 block whitespace-nowrap">Oct 2026</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      AI INFRASTRUCTURE & INFERENCE
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-3">
                      In-path two-tier proxy utilizing local BGE-M3 semantic caching and Microsoft LLMLingua-2 context pruning.
                    </p>

                    <p className="text-xs sm:text-sm font-medium text-zinc-900 leading-relaxed">
                      Eliminated 100% API cost on semantic hits, driving up to ~61% total monthly inference cost reduction.
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed">
                    Local BGE-M3 · Redis HNSW · LLMLingua-2 · Express.js · FinOps
                  </div>
                </article>

                {/* CARD 3: SENTRA-SAFEQUERY */}
                <article className="group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <Link
                          href="/projects/sentra-safequery"
                          className="hover:underline focus:outline-none"
                        >
                          Sentra-SafeQuery
                          <span className="inline-block ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                        </Link>
                      </h4>
                      <div className="shrink-0 flex flex-col items-end gap-1 pt-0.5">
                        <span className="h-4 flex items-center justify-end text-[11px] font-medium text-zinc-500">Personal</span>
                        <span className="text-[11px] font-mono text-zinc-400 block whitespace-nowrap">Oct 2026</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      AI SECURITY & APPLIED COMPILERS
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-3">
                      Privacy-preserving Text-to-SQL copilot democratizing core banking data mart analysis for frontline officers.
                    </p>

                    <p className="text-xs sm:text-sm font-medium text-zinc-900 leading-relaxed">
                      Zero PII leak via ephemeral SessionVault, 100% destructive query mitigation with sqlglot AST firewall.
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed">
                    sqlglot AST · Python · SessionVault · SQLAlchemy · UU PDP Compliance
                  </div>
                </article>

                {/* CARD 4: BANDHA CLOUD ECOSYSTEM */}
                <article className="group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <Link
                          href="/projects/bandha"
                          className="hover:underline focus:outline-none"
                        >
                          Bandha: Multi-Modal AI Finance
                          <span className="inline-block ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                        </Link>
                      </h4>
                      <div className="shrink-0 flex flex-col items-end gap-1 pt-0.5">
                        <div className="h-6 flex items-center justify-end">
                          <img
                            src="/logo/bandha.png"
                            alt="Bandha"
                            title="Bandha (Personal Project)"
                            className="h-6 w-6 rounded-md object-cover opacity-90 group-hover:opacity-100 transition-opacity shadow-2xs"
                          />
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400 block whitespace-nowrap">Sep 2026</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      MOBILE AI & COMPOUND ENSEMBLE
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-3">
                      Multi-modal personal finance app & Telegram bot orchestrating a heterogeneous Quad-AI pipeline.
                    </p>

                    <p className="text-xs sm:text-sm font-medium text-zinc-900 leading-relaxed">
                      Reduced data entry friction by ~92% (&lt;3s) via Whisper STT, Gemini OCR, and Compound GPT-OSS 120B.
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed">
                    Flutter · Express.js · Groq Whisper · Llama 3.3 · Gemini Flash · Google Sheets
                  </div>
                </article>

                {/* CARD 5: NVIDIA TIME-SERIES */}
                <article className="group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <a
                          href="https://stocks-prediction-thesis-nopeakbar.vercel.app/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline focus:outline-none"
                        >
                          NVIDIA Stock Bi-LSTM
                          <span className="inline-block ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                        </a>
                      </h4>
                      <div className="shrink-0 flex flex-col items-end gap-1 pt-0.5">
                        <div className="h-4 flex items-center justify-end">
                          <img
                            src="/logo/upn.png"
                            alt="UPN Veteran Yogyakarta"
                            title="UPN Veteran Yogyakarta"
                            className="h-5 sm:h-[22px] w-auto max-w-[64px] object-contain object-right opacity-85 group-hover:opacity-100 transition-opacity"
                          />
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400 block whitespace-nowrap">Feb 2026</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      DEEP LEARNING & TIME-SERIES
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-3">
                      Recurrent neural network evaluating the predictive impact of technical indicators.
                    </p>

                    <p className="text-xs sm:text-sm font-medium text-zinc-900 leading-relaxed">
                      Benchmarked 10 model variants, achieving 2.29% MAPE on test distributions.
                    </p>

                    {/* Campus E-Prints Publication Button */}
                    <div className="mt-3.5">
                      <a
                        href="http://eprints.upnyk.ac.id/47375/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 hover:text-zinc-950 border border-zinc-200/80 transition-colors shadow-2xs group/btn"
                      >
                        <FileText className="w-3 h-3 text-zinc-500 group-hover/btn:text-zinc-700" />
                        <span>E-Prints UPNYK</span>
                        <ArrowUpRight className="w-3 h-3 text-zinc-400 group-hover/btn:text-zinc-700 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                      </a>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed">
                    Python · Bi-LSTM · TensorFlow · Time-Series · Next.js
                  </div>
                </article>

              </div>
            </section>

            {/* SECTION 3: WRITING & PUBLICATIONS */}
            <section className="scroll-mt-24" id="writing">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-4 w-1 bg-zinc-900 rounded-full"></span>
                <h2 className="text-xs font-mono font-semibold uppercase tracking-widest text-zinc-500">
                  Writing &amp; Publications
                </h2>
              </div>

              <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                    Publications &amp; Technical Writing
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 font-mono">
                    Peer-reviewed conference proceedings, sports analytics, and empirical data stories.
                  </p>
                </div>
                <a
                  href="https://medium.com/@nopeakbar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-xs font-mono text-zinc-500 hover:text-zinc-900 transition-colors group shrink-0"
                >
                  Visit Medium <span className="inline-block transition-transform group-hover:translate-x-0.5 ml-1">→</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* CARD 1: PUBLISHED PAPER - ISBN REGISTRATION SYSTEM (FEATURED FULL-WIDTH) */}
                <article className="sm:col-span-2 group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <a
                          href="https://proceeding.researchsynergypress.com/index.php/cset/article/view/1007"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline focus:outline-none flex items-center gap-1.5"
                        >
                          Published Paper: Web-Based ISBN Registration System (RSF ICSRD-2025) <span className="inline-block transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                        </a>
                      </h4>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-medium text-zinc-500 block">RSF Press</span>
                        <span className="text-[11px] font-mono text-zinc-400 block">Oct 2025</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      SYSTEM ARCHITECTURE &amp; ACADEMIC PUBLICATION
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-3">
                      Architected and engineered the centralized web-based ISBN registration portal at LPPM UPN &quot;Veteran&quot; Yogyakarta using the Rapid Application Development (RAD) method, replacing fragmented manual paperwork with unified digital validation.
                    </p>

                    <p className="text-xs sm:text-sm font-medium text-zinc-900 leading-relaxed">
                      Peer-reviewed and published in RSF Conference Series: Engineering and Technology (ICSRD-2025).
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed flex flex-wrap items-center justify-between gap-2">
                    <span>RAD Method · PHP · MySQL · Web Systems · ICSRD-2025 · Peer-Reviewed</span>
                    <a
                      href="https://proceeding.researchsynergypress.com/index.php/cset/article/view/1007"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-zinc-900 hover:underline inline-flex items-center gap-1 group-hover:text-zinc-950"
                    >
                      Read Paper <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>

                {/* CARD 2: INDONESIA VS BAHRAIN & CHINA H2H */}
                <article className="group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <a
                          href="https://medium.com/@nopeakbar/analisis-head-to-head-timnas-indonesia-vs-bahrain-dan-china-sejak-tahun-1934-a9f92edb1646"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline focus:outline-none flex items-center gap-1.5"
                        >
                          Indonesia vs Bahrain & China: 90-Year H2H Analysis <span className="inline-block transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                        </a>
                      </h4>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-medium text-zinc-500 block">Medium</span>
                        <span className="text-[11px] font-mono text-zinc-400 block">Oct 2024</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      HISTORICAL SPORTS ANALYTICS & EDA
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      A statistical head-to-head investigation published on Medium exploring 90 years of international football match data (1934–2024). Leveraging Python and Pandas over Kaggle's comprehensive historical records to evaluate win-loss-draw distributions and tactical historical context ahead of the 2026 FIFA World Cup Qualifiers.
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed flex flex-wrap items-center justify-between gap-2">
                    <span>Python · Pandas · Historical Data · Sports Analytics</span>
                    <a
                      href="https://medium.com/@nopeakbar/analisis-head-to-head-timnas-indonesia-vs-bahrain-dan-china-sejak-tahun-1934-a9f92edb1646"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-zinc-900 hover:underline inline-flex items-center gap-1 group-hover:text-zinc-950"
                    >
                      Read on Medium <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>

                {/* CARD 2: EA FC 25 SOUTHEAST ASIAN PLAYER RATINGS */}
                <article className="group bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        <a
                          href="https://nopeakbar.medium.com/analisis-rating-pemain-asia-tenggara-di-permainan-konsol-ea-fc-25-menggunakan-python-eb700f83bf75"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline focus:outline-none flex items-center gap-1.5"
                        >
                          EA FC 25: Southeast Asian Player Ratings Analysis <span className="inline-block transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">→</span>
                        </a>
                      </h4>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-medium text-zinc-500 block">Medium</span>
                        <span className="text-[11px] font-mono text-zinc-400 block">Sep 2024</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      EXPLORATORY DATA ANALYSIS & SPORTS DATA
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      An exploratory data analysis published on Medium examining Southeast Asian footballers featured in EA Sports FC 25. Utilizing Python, Pandas, Seaborn, and Matplotlib, this study filtered and benchmarked 13 ASEAN players (across Indonesia, the Philippines, and Thailand) to evaluate Overall Rating (OVR) hierarchies, sprint speeds, and dribbling performance.
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-100 text-[11px] font-mono text-zinc-400 leading-relaxed flex flex-wrap items-center justify-between gap-2">
                    <span>Python · Pandas · Seaborn · Matplotlib · Sports Analytics</span>
                    <a
                      href="https://nopeakbar.medium.com/analisis-rating-pemain-asia-tenggara-di-permainan-konsol-ea-fc-25-menggunakan-python-eb700f83bf75"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-zinc-900 hover:underline inline-flex items-center gap-1 group-hover:text-zinc-950"
                    >
                      Read on Medium <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              </div>
            </section>

            {/* SECTION 4: CREDENTIALS & HONORS */}
            <section className="scroll-mt-24" id="credentials">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-4 w-1 bg-zinc-900 rounded-full"></span>
                <h2 className="text-xs font-mono font-semibold uppercase tracking-widest text-zinc-500">
                  Credentials &amp; Honors
                </h2>
              </div>

              <div className="mb-6">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                  Verified Credentials &amp; Cohort Honors
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-zinc-500 font-mono">
                  Official national competency certifications and professional bootcamp cohort recognitions.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* KARTU 1: KOMDIGI Junior Mobile Programmer */}
                <article className="group bg-white border border-zinc-200/90 rounded-2xl p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        Junior Mobile Programmer
                      </h4>
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <img
                          src="/logo/digitalent.png"
                          alt="KOMDIGI Digitalent"
                          className="h-7 sm:h-8 w-auto max-w-[80px] object-contain object-right"
                        />
                        <span className="text-[11px] font-mono text-zinc-400 block">Aug 2025 — 2028</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      NATIONAL COMPETENCY CREDENTIAL
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      Certified under Vocational School Graduate Academy (VSGA) by Kementerian Komunikasi dan Digital (KOMDIGI). Validated standard mobile software programming competencies.
                    </p>
                  </div>

                  {/* Interactive Action Bar */}
                  <div className="pt-4 mt-6 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyId("193107451110-11")}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer border ${
                        copiedId
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200/80 active:scale-95"
                      }`}
                      title="Click to copy credential ID"
                    >
                      {copiedId ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied! ✓</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-zinc-400" />
                          <span>ID: 193107451110-11</span>
                        </>
                      )}
                    </button>

                    <a
                      href="https://digitalent.komdigi.go.id/cek-sertifikat#"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline group-hover:text-zinc-950 transition-colors"
                    >
                      <span>Cek Kredensial</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </article>

                {/* KARTU 2: berijalan Cohort Award */}
                <article className="group bg-white border border-zinc-200/90 rounded-2xl p-6 shadow-sm hover:border-zinc-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <h4 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-zinc-950 transition-colors leading-snug">
                        Best Progressive Developer
                      </h4>
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <img
                          src="/logo/berijalan.png"
                          alt="berijalan"
                          className="h-5 sm:h-6 w-auto max-w-[90px] sm:max-w-[110px] object-contain object-right"
                        />
                        <span className="text-[11px] font-mono text-zinc-400 block">Oct 2026</span>
                      </div>
                    </div>

                    <span className="block text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 mb-3">
                      COHORT PERFORMANCE AWARD
                    </span>

                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      Awarded &apos;Best Progressive Developer&apos; in Fullstack Developer Bootcamp Batch 18 by berijalan, recognizing continuous growth and outstanding technical velocity across the initial training phase, enterprise project implementation, and final capstone presentation.
                    </p>
                  </div>

                  {/* Interactive Action Bar */}
                  <div className="pt-4 mt-6 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-mono text-zinc-600 bg-zinc-50 border border-zinc-200/80">
                      Bootcamp Batch 18
                    </span>
                  </div>
                </article>
              </div>
            </section>

            {/* SECTION 5: CONTACT */}
            <section className="scroll-mt-24 pt-8 border-t border-zinc-200" id="contact">
              <div className="flex items-center gap-3 mb-6">
                <span className="h-4 w-1 bg-zinc-900 rounded-full"></span>
                <h2 className="text-xs font-mono font-semibold uppercase tracking-widest text-zinc-500">
                  Contact
                </h2>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-8 shadow-sm">
                <h3 className="text-2xl font-bold tracking-tight text-zinc-900">
                  Let's build something exceptional.
                </h3>
                <p className="mt-3 text-sm text-zinc-600 max-w-lg leading-relaxed">
                  Whether you need to scale enterprise generative AI, audit vector retrieval efficiency, or build resilient cloud backend architectures, my inbox is open.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <a
                    className="inline-flex items-center px-5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-white bg-zinc-900 hover:bg-zinc-800 transition shadow-sm"
                    href="mailto:nopeakbar@gmail.com"
                  >
                    nopeakbar@gmail.com
                  </a>
                  <a
                    className="inline-flex items-center px-5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-zinc-700 bg-white border border-zinc-300 hover:bg-zinc-50 transition"
                    href="https://www.linkedin.com/in/noveanto-nur-akbar/"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Connect on LinkedIn
                  </a>
                </div>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="pt-12 text-xs font-mono text-zinc-400 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <p>© 2026 Noveanto Nur Akbar. Built with semantic craft & clean principles.</p>
              <div className="flex items-center gap-4">
                <a className="hover:text-zinc-600 transition-colors" href="#">
                  Back to top ↑
                </a>
              </div>
            </footer>

          </main>
        </div>
      </div>
    </div>
  );
}