"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  ShieldCheck,
  Zap,
  RefreshCw,
  FileCode,
  Database,
  Layers,
  Lock,
} from "lucide-react";

// ==========================================
// CODE BLOCK COMPONENT WITH COPY BUTTON
// ==========================================
function CodeBlock({
  filename,
  language = "typescript",
  code,
}: {
  filename: string;
  language?: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="my-5 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100 overflow-hidden shadow-sm">
      {/* Code Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800 text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300">
          <FileCode className="w-3.5 h-3.5 text-zinc-400" />
          <span className="font-medium text-zinc-200">{filename}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700/60">
            {language}
          </span>
          <button
            onClick={handleCopy}
            type="button"
            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors text-xs"
            title="Copy code"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-sans text-[11px]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="font-sans text-[11px]">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Body */}
      <div className="p-4 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono">
        <pre className="text-zinc-200 font-mono">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

export default function AnyflowBoardServiceCaseStudyPage() {
  const codeCrypto = `// Path: src/shared/security/crypto.ts
import crypto from 'node:crypto';
import { env } from '../../config/env.js';

const ZERO_IV_16 = Buffer.alloc(16, 0);
const STRICT_BASE64_RE =
  /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

// ISO 27001 A.10.1 Key Separation:
// Transport key (AES-128-CBC PBKDF2-SHA256) terpisah dari DB PII key (AES-256-CBC).
const primaryTransportKeyBuf = crypto.pbkdf2Sync(
  env.EFFECTIVE_ACCESS_KEY_SECRET,
  Buffer.from(env.EFFECTIVE_ACCESS_KEY_SALT, 'utf8'),
  65_536,
  16,
  'sha256'
);

export function decryptAccessKey(strToDecrypt: string): string | null {
  if (!strToDecrypt || typeof strToDecrypt !== 'string') return null;

  let decodedStr: string;
  try {
    decodedStr = decodeURIComponent(strToDecrypt).trim();
  } catch {
    return null;
  }

  // O(1) pre-check format Base64 ketat (fail-closed, tanpa fallback plaintext)
  if (
    !decodedStr ||
    decodedStr.length < 16 ||
    decodedStr.length > 512 ||
    decodedStr.length % 4 !== 0 ||
    !STRICT_BASE64_RE.test(decodedStr)
  ) {
    return null;
  }

  const cipherBuf = Buffer.from(decodedStr, 'base64');
  if (cipherBuf.length === 0 || cipherBuf.length % 16 !== 0) return null;

  const decipher = crypto.createDecipheriv('aes-128-cbc', primaryTransportKeyBuf, ZERO_IV_16);
  const result = Buffer.concat([decipher.update(cipherBuf), decipher.final()]).toString('utf8');
  return !result || result.includes('\\u0000') ? null : result.trim() || null;
}`;

  const codeCacheEpoch = `// Path: src/shared/cache/two-tier-cache.ts
export class CacheEpochManager {
  private readonly localEpochs = new MemoryLruCache(10_000);

  async bumpEpochs(scopeKeys: string[]): Promise<void> {
    const unique = Array.from(new Set(scopeKeys.filter(Boolean)));
    if (unique.length === 0) return;

    // Update L1 epoch secara instan
    for (const k of unique) {
      this.localEpochs.set(
        k,
        (this.localEpochs.get<number>(k) ?? 0) + 1,
        EPOCH_LOCAL_TTL_SECONDS
      );
    }

    // Atomic O(1) Redis pipeline invalidation (tanpa pernah scan KEYS O(N))
    const redis = getRedisClient();
    if (redis) {
      const pipeline = redis.pipeline();
      for (const k of unique) {
        pipeline.incr(\`epoch:\${k}\`);
        pipeline.expire(\`epoch:\${k}\`, EPOCH_LOCAL_TTL_SECONDS);
      }
      await pipeline.exec();
    }
  }
}`;

  const codeRateLimitLua = `-- Path: src/plugins/rate-limit.plugin.ts (Sliding-Window Redis Lua Script)
local key = KEYS[1]
local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local maxReq = tonumber(ARGV[3])
local member = ARGV[4]

redis.call('ZREMRANGEBYSCORE', key, '-inf', now - windowMs)
local count = redis.call('ZCARD', key)
if count >= maxReq then
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  local retryMs = windowMs
  if oldest[2] then
    retryMs = math.max(1000, tonumber(oldest[2]) + windowMs - now)
  end
  return { 0, maxReq, 0, math.ceil(retryMs / 1000), math.ceil((now + retryMs) / 1000) }
end

redis.call('ZADD', key, now, member)
redis.call('PEXPIRE', key, windowMs + 1000)
local remaining = math.max(0, maxReq - (count + 1))
return { 1, maxReq, remaining, 1, math.ceil((now + windowMs) / 1000) }`;

  const codePdfSanitizer = `// Path: src/shared/security/sanitizer.ts
const PDF_ACTIVE_TRIGGER_RE =
  /\\/(?:JavaScript|JS|Launch|RichMedia|AA|SubmitForm|ImportData)\\b/;
const PDF_SCRIPT_OR_URI_TRIGGER_RE = /<script\\b|\\/URI\\s*\\(\\s*javascript:/i;

function stripPdfBinaryStreams(latin1Body: string): string {
  return latin1Body.replace(/\\bstream[\\r\\n]+[\\s\\S]*?endstream\\b/g, 'stream\\nendstream');
}

function decodePdfHexNameEscapes(latin1Body: string): string {
  return latin1Body.replace(/#([0-9a-fA-F]{2})/g, (_, hex: string) =>
    String.fromCharCode(parseInt(hex, 16))
  );
}

function assertNoPdfActiveTriggers(buffer: Buffer, field: 'files' | 'attachments', message: string): void {
  if (!env.STRICT_PDF_ACTIVE_CONTENT_CHECK) return;
  const structureOnly = stripPdfBinaryStreams(buffer.toString('latin1'));
  const decodedStructure = decodePdfHexNameEscapes(structureOnly);

  if (
    PDF_ACTIVE_TRIGGER_RE.test(structureOnly) ||
    PDF_ACTIVE_TRIGGER_RE.test(decodedStructure) ||
    PDF_SCRIPT_OR_URI_TRIGGER_RE.test(structureOnly) ||
    PDF_SCRIPT_OR_URI_TRIGGER_RE.test(decodedStructure)
  ) {
    throw new ValidationError('Validation failed', { [field]: [message] });
  }
}`;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] antialiased selection:bg-zinc-200 selection:text-zinc-900">
      {/* ======================================================== */}
      {/* 1. TOP-DOWN HERO SECTION (Full-Width Container)          */}
      {/* ======================================================== */}
      <header className="border-b border-zinc-200/90 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 pt-12 pb-10">
          {/* Back Button */}
          <Link
            href="/#selected-work"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-500 hover:text-zinc-900 transition-colors mb-6 group"
          >
            <span className="transition-transform group-hover:-translate-x-1">←</span> Back to Overview
          </Link>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-zinc-500 mb-4">
            <span className="font-semibold text-zinc-900">berijalan (Anyflow 2.0)</span>
            <span>•</span>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 font-medium text-zinc-700">
              Backend Service Migration
            </span>
            <span>•</span>
            <span className="text-zinc-400">Nov – Des 2026</span>
          </div>

          {/* Main Title */}
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 max-w-4xl leading-[1.15] mb-4 font-sans">
            Anyflow Board API: Migrasi 1 Service Laravel ke Fastify v5 Tanpa Downtime
          </h1>

          {/* Subtitle / Executive Pitch */}
          <p className="text-zinc-600 text-base sm:text-lg max-w-3xl leading-relaxed mb-6 font-normal">
            Replikasi 16 endpoint Board Approval API dari monolith PHP Laravel ke microservice Fastify v5 yang terisolasi penuh (zero-touch terhadap tabel Spring Boot), dilengkapi kontrol keamanan S1–S8, cache dua lapis, dan verifikasi head-to-head di PostgreSQL 16 tanpa mengubah kode frontend.
          </p>

          {/* Tag Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {[
              "Fastify v5",
              "TypeScript",
              "Kysely",
              "PostgreSQL 16",
              "Redis Lua",
              "MinIO / S3",
              "AES-128 / 256 Interop",
              "Vitest",
              "Node.js ETL",
            ].map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 text-xs font-mono rounded-md bg-white border border-zinc-200/90 text-zinc-700 shadow-sm"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Quick Metrics / Specs Box (4-Grid Simetris) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 rounded-xl border border-zinc-200/90 bg-white shadow-sm">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                Scope Migrasi
              </div>
              <div className="text-sm font-semibold text-zinc-900">
                1 Service · 16 Endpoints
              </div>
              <div className="text-[11px] font-mono text-zinc-500">
                Zero Frontend Rewrite
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                Throughput (Real PG 16)
              </div>
              <div className="text-sm font-semibold text-emerald-700">
                1,858 vs 132 req/s
              </div>
              <div className="text-[11px] font-mono text-zinc-500">
                ~14.1× vs Spring Boot JPA
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                Memory Footprint (Idle)
              </div>
              <div className="text-sm font-semibold text-zinc-900">
                77.4 MB vs 390.6 MB
              </div>
              <div className="text-[11px] font-mono text-zinc-500">
                ~5.0× Lower Working Set
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                Testing &amp; Concurrency
              </div>
              <div className="text-sm font-semibold text-zinc-900">
                39/39 Unit · 26/26 E2E
              </div>
              <div className="text-[11px] font-mono text-zinc-500">
                Race Guard: 1 OK / 9 Blocked
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ======================================================== */}
      {/* 2. MAIN READING AREA + SLIM STICKY SIDEBAR               */}
      {/* ======================================================== */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* SISI KIRI: SLIM STICKY RAIL (3 dari 12 Kolom / ~25%) */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-8 space-y-8">
            <div className="space-y-4 pb-6 border-b border-zinc-200">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Peran
                </div>
                <div className="text-sm font-semibold text-zinc-900 mt-0.5">
                  Freelance Backend Engineer
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Ekosistem
                </div>
                <div className="text-sm font-semibold text-zinc-900 mt-0.5">
                  Anyflow (Enterprise Approval Workflow)
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Ruang Lingkup
                </div>
                <div className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                  1 Microservice (<code className="font-mono text-zinc-800">api-board-service</code>), Migrasi Skema <code className="font-mono text-zinc-800">trn_board_*</code>, ETL Toolkit <code className="font-mono text-zinc-800">migrasi-db</code> &amp; Handoff Gateway
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Isolasi Data
                </div>
                <div className="text-xs font-semibold text-zinc-700 mt-0.5 font-mono">
                  Zero-Touch Spring Boot Tables
                </div>
              </div>
            </div>

            {/* Table of Contents */}
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-3 font-semibold">
                Daftar Isi
              </div>
              <nav className="space-y-2 text-xs font-mono text-zinc-500">
                <a href="#context" className="block hover:text-zinc-950 transition-colors py-0.5">
                  01. Konteks &amp; Scope 1 Service
                </a>
                <a href="#architecture" className="block hover:text-zinc-950 transition-colors py-0.5">
                  02. Arsitektur Zero-Touch &amp; 16 API
                </a>
                <a href="#deep-dive" className="block hover:text-zinc-950 transition-colors py-0.5">
                  03. Implementasi Kritis
                </a>
                <a href="#security" className="block hover:text-zinc-950 transition-colors py-0.5">
                  04. Kontrol Keamanan (S1–S8)
                </a>
                <a href="#benchmarks" className="block hover:text-zinc-950 transition-colors py-0.5">
                  05. Benchmark vs Spring Boot
                </a>
                <a href="#takeaways" className="block hover:text-zinc-950 transition-colors py-0.5">
                  06. Kesimpulan Rekayasa
                </a>
              </nav>
            </div>
          </aside>

          {/* SISI KANAN: WIDE CASE STUDY CONTENT (9 dari 12 Kolom / ~75%) */}
          <article className="lg:col-span-9 space-y-14 text-zinc-700 leading-relaxed text-[15px] sm:text-base">
            {/* ======================================================== */}
            {/* SECTION 1: CONTEXT & SCOPE 1 SERVICE                     */}
            {/* ======================================================== */}
            <section id="context" className="space-y-5 scroll-mt-10">
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 border-b border-zinc-200 pb-3">
                01. Konteks &amp; Strategi Strangler-Fig (1 Service Only)
              </h2>
              <p>
                <strong className="text-zinc-900 font-semibold">Anyflow</strong> adalah platform manajemen alur persetujuan digital (<strong className="text-zinc-900 font-semibold">Digital Workflow &amp; Formal Approval</strong>) yang digunakan untuk memproses dokumen formal seperti Memo Internal, Purchase Requisition (PR), dan disposisi lintas departemen secara berjenjang.
              </p>
              <p>
                Pada arsitektur <strong className="text-zinc-900 font-semibold">Anyflow 2.0</strong>, mayoritas modul sudah dimigrasikan ke microservices Kotlin/Spring Boot. Namun, hasil investigasi kode frontend Next.js mengungkap bahwa 4 alur legacy (<code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-800">My Request</code>, <code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-800">New Request</code>, <code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-800">Approval</code>, dan <code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-800">Acknowledge</code>) masih memanggil <strong className="text-zinc-900 font-semibold">15+1 endpoint Board API</strong> langsung ke monolith PHP Laravel lama.
              </p>

              <div className="space-y-4 my-6">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:border-neutral-300 shadow-xs">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                        Decision 01 // Avoiding Double Work
                      </span>
                      <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                        Langsung Fastify v5, Bukan Re-implement di Spring Boot
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                      1 Standalone Service
                    </span>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed mt-2">
                    Fokus proyek ini secara sadar dibatasi pada <strong>1 microservice mandiri</strong> (<code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">api-board-service</code>) tanpa merombak 11 service Kotlin lainnya. Daripada menulis ulang ke-16 endpoint tersebut di Spring Boot lalu nanti dimigrasi lagi, membangunnya langsung di Fastify v5 + TypeScript mempercepat delivery sekaligus menurunkan beban memori secara drastis.
                  </p>
                  <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-mono text-neutral-500">
                    <span>Pola Migrasi: Strangler-Fig Adapter</span>
                    <span className="font-semibold text-neutral-900">0 Baris Perubahan Kode React</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:border-neutral-300 shadow-xs">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                        Decision 02 // Strict Backward Parity
                      </span>
                      <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                        Paritas Kontrak JSON &amp; Paginasi Laravel 1:1
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 whitespace-nowrap font-medium">
                      Drop-In Replacement
                    </span>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed mt-2">
                    Struktur respons, kode status error (<code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">401/403/404/409/422</code>), dan envelope <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">LengthAwarePaginator</code> direplikasi identik. Tim frontend cukup mengubah satu environment variable URL untuk memutus ketergantungan ke monolith PHP.
                  </p>
                  <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-mono text-neutral-500">
                    <span>Cutover Strategy: Config Switch</span>
                    <span className="font-semibold text-emerald-700">16 / 16 Endpoint Parity</span>
                  </div>
                </div>
              </div>
            </section>

            {/* ======================================================== */}
            {/* SECTION 2: ZERO-TOUCH ARCHITECTURE & 16 ENDPOINTS        */}
            {/* ======================================================== */}
            <section id="architecture" className="space-y-5 scroll-mt-10">
              <h2 className="text-2xl font-bold tracking-tight text-neutral-900 border-b border-neutral-200 pb-3">
                02. Arsitektur Isolasi Database (Opsi A) &amp; Peta 16 Endpoint
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Untuk menjamin nol regresi pada sistem produksi yang sedang berjalan, <code className="text-xs font-mono bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-800">api-board-service</code> menerapkan isolasi skema <strong className="text-neutral-900 font-semibold">Opsi A</strong>: seluruh state transaksi Board disimpan pada <strong className="text-neutral-900 font-semibold">8 tabel baru <code className="text-xs font-mono bg-neutral-100 px-1 py-0.5 rounded text-neutral-800">trn_board_*</code></strong>, sementara tabel master dibaca <em>read-only</em> dan tabel transaksi Spring Boot tidak disentuh sama sekali.
              </p>

              {/* Topology Blueprint Card */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:border-neutral-300 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-4 pb-3 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      System Topology // Isolated Board Service
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-600" />
                      Alur Request &amp; Isolasi Storage
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    Non-Eureka Standalone
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl border border-neutral-200/80 bg-neutral-50/70">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1.5 font-semibold">
                      Ingress &amp; Gateway
                    </div>
                    <p className="font-semibold text-neutral-900">Next.js Frontend → Spring Cloud Gateway</p>
                    <p className="text-neutral-500 mt-1 text-[11px]">
                      Rewrite <code className="font-mono text-neutral-700">/gateway/board/**</code> ke <code className="font-mono text-neutral-700">/api/v1/board/*</code> dengan header security standar.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-emerald-200/90 bg-emerald-50/50">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-900 mb-1.5 font-semibold">
                      Migrated Service (Scope)
                    </div>
                    <p className="font-semibold text-emerald-950">api-board-service (Fastify v5)</p>
                    <p className="text-emerald-900/80 mt-1 text-[11px]">
                      Auth dual-mode, Kysely SQL, Redis Lua rate limiter, Two-Tier L1/L2 cache, &amp; PDF guard.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-neutral-200/80 bg-neutral-50/70">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1.5 font-semibold">
                      Persistence &amp; Cache
                    </div>
                    <p className="font-semibold text-neutral-900">PostgreSQL 16 · Redis 7 · MinIO/S3</p>
                    <p className="text-neutral-500 mt-1 text-[11px]">
                      Read-only <code className="font-mono text-neutral-700">mst_*</code>, Read/Write <code className="font-mono text-neutral-700">trn_board_*</code>, presigned TTL 300s.
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-mono text-neutral-500">
                  <span>Migrasi SQL: 001–003 (Composite, Partial Waiting &amp; Audit Table)</span>
                  <span className="font-semibold text-emerald-700">Spring Boot Tables: Untouched</span>
                </div>
              </div>

              {/* 16 Endpoints Summary Table */}
              <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden shadow-xs">
                <div className="p-4 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-700">
                    Pemetaan 16 Endpoint (/api/v1/board/*)
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    + GET /health
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse min-w-[520px]">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50/80 font-mono text-[11px] text-neutral-500 uppercase tracking-wider">
                        <th className="py-3 px-4 font-semibold">Kelompok</th>
                        <th className="py-3 px-4 font-semibold">Jumlah</th>
                        <th className="py-3 px-4 font-semibold">Endpoint Utama</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      <tr>
                        <td className="py-3 px-4 font-medium text-neutral-900">Master Data</td>
                        <td className="py-3 px-4 font-mono text-neutral-600">5</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-neutral-600">
                          /users · /organizations · /list-taxo · /list-taxo-custom · /user-organizations
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-medium text-neutral-900">Kanban List &amp; Indicator</td>
                        <td className="py-3 px-4 font-mono text-neutral-600">4</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-neutral-600">
                          /buckets · /buckets/has-waiting (hotfix #16) · /requests · /acknowledge
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-medium text-neutral-900">Detail &amp; Approval Action</td>
                        <td className="py-3 px-4 font-mono text-neutral-600">4</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-neutral-600">
                          GET /:id/detail · GET /:id/detail-approval · POST /:id/detail · POST /:id/remove
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-medium text-neutral-900">Storage &amp; PDF Streaming</td>
                        <td className="py-3 px-4 font-mono text-neutral-600">3</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-neutral-600">
                          POST /new-document · GET /:id/view (TTL 300s) · GET /:id/download
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* ======================================================== */}
            {/* SECTION 3: DEEP-DIVE CODE IMPLEMENTATION                 */}
            {/* ======================================================== */}
            <section id="deep-dive" className="space-y-6 scroll-mt-10">
              <h2 className="text-2xl font-bold tracking-tight text-neutral-900 border-b border-neutral-200 pb-3">
                03. Implementasi Kritis: Kriptografi, Cache &amp; Rate Limiting
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Berikut potongan kode produksi dari <code className="text-xs font-mono bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-800">api-board-service</code> yang menjadi fondasi kinerja tinggi dan ketahanan keamanan:
              </p>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Cryptographic Interoperability // ISO 27001 A.10.1
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                      Key Separation &amp; Fail-Closed Access Key Decryption
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    AES-128 / 256-CBC
                  </span>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Kunci transport (<code className="text-xs font-mono">X-Access-Key</code> via PBKDF2-SHA256 65.536 iterasi di OpenSSL native) dipisahkan tegas dari kunci dekripsi kolom PII database (<code className="text-xs font-mono">mst_user.email</code> / <code className="text-xs font-mono">full_name</code> / <code className="text-xs font-mono">employee_id</code>). Format Base64 divalidasi ketat dalam <code className="text-xs font-mono">O(1)</code> sebelum menyentuh OpenSSL atau database.
                </p>
                <CodeBlock filename="src/shared/security/crypto.ts" language="typescript" code={codeCrypto} />
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Two-Tier Caching // Instant Invalidation
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                      CacheEpochManager: Invalidasi O(1) Tanpa Key Scan
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    L1 LRU + L2 Redis
                  </span>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Saat ada aksi Approve/Reject/Cancel, service tidak pernah menjalankan <code className="text-xs font-mono">KEYS *</code> yang memblokir Redis. Sebaliknya, versi epoch user/dokumen dinaikkan secara atomik via Redis pipeline (<code className="text-xs font-mono">O(1)</code>), membuat cache list/detail lama otomatis invalid seketika.
                </p>
                <CodeBlock filename="src/shared/cache/two-tier-cache.ts" language="typescript" code={codeCacheEpoch} />
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Abuse Protection // Distributed Limiter
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                      Sliding-Window Rate Limit via Atomic Redis Lua
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    Zero Race &amp; Anti-Bypass
                  </span>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Menerapkan batas terdistribusi berbasis Redis sorted-set Lua script (dengan graceful fallback ke in-memory saat Redis offline). Request tanpa autentikasi dibatasi ketat per IP (tanpa mengandalkan header <code className="text-xs font-mono">User-Agent</code> yang mudah dipalsukan).
                </p>
                <CodeBlock filename="src/plugins/rate-limit.plugin.ts" language="lua" code={codeRateLimitLua} />
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Upload Security // PDF Inspection
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                      Active-Content Scanner untuk Lampiran PDF
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    Magic Bytes + Hex Decode
                  </span>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Sebelum PDF disimpan ke MinIO/S3, isi struktur file (di luar binary stream) di-decode dari escape hex <code className="text-xs font-mono">#xx</code> lalu dipindai untuk memblokir trigger aktif berbahaya seperti <code className="text-xs font-mono">/JavaScript</code>, <code className="text-xs font-mono">/Launch</code>, <code className="text-xs font-mono">/AA</code>, dan <code className="text-xs font-mono">/SubmitForm</code>.
                </p>
                <CodeBlock filename="src/shared/security/sanitizer.ts" language="typescript" code={codePdfSanitizer} />
              </div>
            </section>

            {/* ======================================================== */}
            {/* SECTION 4: SECURITY CONTROLS S1–S8 & AUDIT               */}
            {/* ======================================================== */}
            <section id="security" className="space-y-5 scroll-mt-10">
              <h2 className="text-2xl font-bold tracking-tight text-neutral-900 border-b border-neutral-200 pb-3">
                04. Kontrol Keamanan (S1–S8) &amp; Catatan Audit Lintas Tim
              </h2>

              <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden shadow-xs">
                <div className="p-4 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-700">
                    Hardening Checklist api-board-service
                  </span>
                  <span className="text-[11px] font-mono text-emerald-700 font-semibold">
                    OWASP &amp; ISO 27001 Aligned
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse min-w-[520px]">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50/80 font-mono text-[11px] text-neutral-500 uppercase tracking-wider">
                        <th className="py-3 px-4 font-semibold">Kode</th>
                        <th className="py-3 px-4 font-semibold">Kontrol</th>
                        <th className="py-3 px-4 font-semibold">Implementasi Utama</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      <tr>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-900">S1</td>
                        <td className="py-3 px-4 font-medium text-neutral-900">Fail-Closed &amp; Redaction</td>
                        <td className="py-3 px-4 text-neutral-600">Validasi env ketat saat startup (tolak wildcard CORS / secret lemah / JWT &lt; 32 char) &amp; Pino header redaction.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-900">S2</td>
                        <td className="py-3 px-4 font-medium text-neutral-900">Anti-Bypass Rate Limit</td>
                        <td className="py-3 px-4 text-neutral-600">Sliding-window Lua script untuk global IP, unauth IP, auth-fail IP, user, device, &amp; write quota.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-900">S3</td>
                        <td className="py-3 px-4 font-medium text-neutral-900">Auth &amp; Algorithm Pinning</td>
                        <td className="py-3 px-4 text-neutral-600">Dual-mode (X-Access-Key / Bearer JWT HS256–512), tolak alg: none &amp; tolak raw header idUser.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-900">S4</td>
                        <td className="py-3 px-4 font-medium text-neutral-900">Multi-Tenant &amp; Anti-IDOR</td>
                        <td className="py-3 px-4 text-neutral-600">UUID-first ownership check, anti-enumeration array kosong lintas tenant, &amp; ACL per dokumen.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-900">S5</td>
                        <td className="py-3 px-4 font-medium text-neutral-900">Injection, XSS &amp; PDF Guard</td>
                        <td className="py-3 px-4 text-neutral-600">Kysely parameterized SQL, escape wildcard LIKE, assertNoXss, HPP rejection, &amp; Helmet CSP ketat.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-900">S6</td>
                        <td className="py-3 px-4 font-medium text-neutral-900">Masking Storage Key</td>
                        <td className="py-3 px-4 text-neutral-600">DTO menyembunyikan raw S3 key; preview memakai presigned URL dengan TTL dibatasi 300s.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-900">S7</td>
                        <td className="py-3 px-4 font-medium text-neutral-900">Minimasi PII DTO</td>
                        <td className="py-3 px-4 text-neutral-600">Payload JSON memprioritaskan employee_id agar email pribadi korporat tidak terekspos ke klien.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-900">S8</td>
                        <td className="py-3 px-4 font-medium text-neutral-900">Read-Only Runtime Mode</td>
                        <td className="py-3 px-4 text-neutral-600">Flag DB_READ_ONLY=true di level sesi PostgreSQL untuk verifikasi aman sebelum cutover.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Proactive Cross-Team Engineering
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-neutral-900 mt-0.5 flex items-center gap-2">
                      <Lock className="w-4 h-4 text-zinc-700" />
                      Audit Keamanan Lintas Tim (Frontend &amp; Gateway)
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    Handoff Note
                  </span>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Di luar scope service Fastify, gua juga mendokumentasikan temuan keamanan untuk tim frontend &amp; gateway: perbaikan unit <code className="text-xs font-mono">maxAge</code> cookie (milidetik vs detik), penghapusan cookie sesi saat logout, pengetatan flag <code className="text-xs font-mono">httpOnly</code>, penghapusan fallback secret client-side, serta proxy server-side untuk stream PDF agar presigned URL tidak muncul di DevTools Network tab.
                </p>
              </div>
            </section>

            {/* ======================================================== */}
            {/* SECTION 5: HEAD-TO-HEAD BENCHMARK VS SPRING BOOT         */}
            {/* ======================================================== */}
            <section id="benchmarks" className="space-y-6 scroll-mt-10">
              <h2 className="text-2xl font-bold tracking-tight text-neutral-900 border-b border-neutral-200 pb-3">
                05. Uji Performa Head-to-Head vs Spring Boot (Real PostgreSQL 16)
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Untuk mendapatkan angka yang objektif dan terverifikasi, kedua service (<strong className="text-neutral-900 font-semibold">api-board-service Fastify v5</strong> dan <strong className="text-neutral-900 font-semibold">approval-service-anyflow Spring Boot 3.5 / Kotlin</strong>) dijalankan berdampingan terhadap <strong className="text-neutral-900 font-semibold">instance Docker PostgreSQL 16 terisolasi</strong> dengan dataset dummy identik: <strong>50 user AES-256-CBC, 200 dokumen benchmark, dan 30 dokumen khusus write-test</strong>.
              </p>

              {/* Resource Footprint Table */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Empirical Validation // Memory &amp; Artifact Footprint
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                      Konsumsi RAM: Idle vs Post-Load (&gt;100.000 Request)
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60 whitespace-nowrap font-semibold">
                    Docker Local Verified
                  </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-neutral-200/90">
                  <table className="w-full text-xs text-left border-collapse min-w-[500px]">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50/80 font-mono text-[11px] text-neutral-500 uppercase tracking-wider">
                        <th className="py-3 px-4 font-semibold">Metrik Footprint</th>
                        <th className="py-3 px-4 font-semibold">Spring Boot (JVM -Xms256m -Xmx1g)</th>
                        <th className="py-3 px-4 font-semibold text-neutral-900">Fastify v5 (Node.js)</th>
                        <th className="py-3 px-4 font-semibold text-right">Selisih</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 font-mono">
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Idle Working Set RAM</td>
                        <td className="py-3 px-4 text-neutral-500">390.6 MB (peak 624.1 MB)</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">77.4 MB</td>
                        <td className="py-3 px-4 text-right text-emerald-700 font-bold">~5.0× lebih hemat</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Idle Private Memory</td>
                        <td className="py-3 px-4 text-neutral-500">694.5 MB (prod: -Xms1G -Xmx8G)</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">83.8 MB</td>
                        <td className="py-3 px-4 text-right text-emerald-700 font-bold">~8.3× lebih hemat</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Post-Load Working Set RAM</td>
                        <td className="py-3 px-4 text-neutral-500">574.3 MB</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">211.3 MB</td>
                        <td className="py-3 px-4 text-right text-emerald-700 font-bold">~2.7× lebih hemat</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Artifact Build Size</td>
                        <td className="py-3 px-4 text-neutral-500">141.35 MB Fat JAR</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">dist/ JS (Alpine)</td>
                        <td className="py-3 px-4 text-right text-neutral-600">Ringan</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* READ Benchmark Table */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Empirical Validation // Autocannon (c=20, 8s)
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                      Benchmark READ (GET) di PostgreSQL 16
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    200 Dokumen Identik
                  </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-neutral-200/90">
                  <table className="w-full text-xs text-left border-collapse min-w-[540px]">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50/80 font-mono text-[11px] text-neutral-500 uppercase tracking-wider">
                        <th className="py-3 px-4 font-semibold">Endpoint</th>
                        <th className="py-3 px-4 font-semibold">Spring Boot (JPA)</th>
                        <th className="py-3 px-4 font-semibold text-neutral-900">Fastify v5 (Kysely)</th>
                        <th className="py-3 px-4 font-semibold text-right">Rasio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 font-mono">
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">List Buckets (Waiting, cached)</td>
                        <td className="py-3 px-4 text-neutral-500">132.1 req/s · p50 152ms</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">1,858.3 req/s · p50 10ms</td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                            ~14.1×
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">List Buckets (100% Uncached ILIKE)</td>
                        <td className="py-3 px-4 text-neutral-400">—</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">1,892.4 req/s · p50 9ms</td>
                        <td className="py-3 px-4 text-right text-emerald-700 font-bold">0 err</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">List Acknowledge (15/page)</td>
                        <td className="py-3 px-4 text-neutral-500">607.4 req/s · p50 52ms (26 err)</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">1,844.9 req/s · p50 10ms</td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                            ~3.0×
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Document Detail</td>
                        <td className="py-3 px-4 text-neutral-500">625.9 req/s · p50 49ms (24 err)</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">2,477.3 req/s · p50 7ms</td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                            ~4.0×
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed bg-zinc-50 border border-zinc-200/80 rounded-lg p-3">
                  <strong className="text-zinc-900">Root Cause Gap buckets:</strong> Pada kode Spring Boot (BucketApprovalServiceImpl.kt), setiap baris memanggil <code className="font-mono text-zinc-800">getUserFullNameByUUID()</code> 3× per baris (<code className="font-mono text-zinc-800">createdBy</code>, <code className="font-mono text-zinc-800">updatedBy</code>, <code className="font-mono text-zinc-800">completeBy</code>) plus lazy loading relasi JPA — memicu pola <strong>N+1 query</strong>. Fastify mengatasinya dengan batch query Kysely dan composite/partial index.
                </p>
              </div>

              {/* WRITE & Race Condition Benchmark Table */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Empirical Validation // Mutations &amp; Concurrency
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5">
                      Benchmark WRITE (POST / PUT / DELETE) &amp; Race Guard
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    Real PG 16 + MinIO
                  </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-neutral-200/90">
                  <table className="w-full text-xs text-left border-collapse min-w-[540px]">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50/80 font-mono text-[11px] text-neutral-500 uppercase tracking-wider">
                        <th className="py-3 px-4 font-semibold">Operasi Write</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">avg</th>
                        <th className="py-3 px-4 font-semibold">p50</th>
                        <th className="py-3 px-4 font-semibold text-right">p95 / max</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 font-mono">
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Fastify POST /new-document (PDF→MinIO+PG)</td>
                        <td className="py-3 px-4 text-emerald-700">15/15 (201)</td>
                        <td className="py-3 px-4">46.35ms</td>
                        <td className="py-3 px-4">39.78ms</td>
                        <td className="py-3 px-4 text-right">149.26ms</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Fastify POST /:id/detail (Approve + Audit)</td>
                        <td className="py-3 px-4 text-emerald-700">10/10 (200)</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">13.67ms</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">11.25ms</td>
                        <td className="py-3 px-4 text-right">28.68ms</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Fastify POST /:id/remove (Soft Delete)</td>
                        <td className="py-3 px-4 text-emerald-700">10/10 (200)</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">10.52ms</td>
                        <td className="py-3 px-4 font-semibold text-neutral-950">10.43ms</td>
                        <td className="py-3 px-4 text-right">11.55ms</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Spring POST /approval/create (PG only)</td>
                        <td className="py-3 px-4 text-neutral-600">15/15 (200)</td>
                        <td className="py-3 px-4">47.36ms</td>
                        <td className="py-3 px-4">28.71ms</td>
                        <td className="py-3 px-4 text-right">297.75ms</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Spring PUT /approval-request/cancel</td>
                        <td className="py-3 px-4 text-neutral-600">10/10 (200)</td>
                        <td className="py-3 px-4">31.59ms</td>
                        <td className="py-3 px-4">25.81ms</td>
                        <td className="py-3 px-4 text-right">92.11ms</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-sans font-medium text-neutral-900">Spring DELETE /approval-request/delete</td>
                        <td className="py-3 px-4 text-neutral-600">10/10 (200)</td>
                        <td className="py-3 px-4">16.18ms</td>
                        <td className="py-3 px-4">16.16ms</td>
                        <td className="py-3 px-4 text-right">18.13ms</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 text-xs space-y-1.5">
                  <div className="font-mono font-bold text-zinc-800 uppercase tracking-wider text-[11px]">
                    Uji Race Condition (10× Request Paralel ke 1 Dokumen yang Sama)
                  </div>
                  <p className="text-zinc-600 font-mono">
                    • Fastify POST /:id/detail: <span className="text-emerald-700 font-semibold">[200, 403×9]</span> dalam 65.5ms — tepat 1 pemenang, 9 duplikat ditolak aman.
                  </p>
                  <p className="text-zinc-600 font-mono">
                    • Spring PUT /approval-request/cancel: <span className="text-zinc-800">[200×10]</span> dalam 56.1ms — idempotent tanpa penolakan 409 Conflict.
                  </p>
                </div>

                <div className="text-[11px] font-mono text-zinc-400 leading-relaxed pt-1">
                  Catatan metodologi: benchmark single-machine Docker lokal (postgres:16-alpine, redis:7-alpine, minio/minio). Gap pada buckets dipengaruhi eliminasi N+1 JPA selain efisiensi runtime. Rate limiter Fastify dibuka selama stress test agar mengukur kapasitas asli backend; seluruh 39/39 unit test Vitest, 26/26 live E2E checks, dan 20/20 read-only judge tetap terverifikasi terpisah.
                </div>
              </div>

              {/* Supporting ETL Toolkit Card */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-neutral-100">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Supporting Tooling // Data Migration CLI
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5 flex items-center gap-2">
                      <Database className="w-4 h-4 text-zinc-700" />
                      Toolkit ETL migrasi-db (MySQL → PostgreSQL trn_board_*)
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 whitespace-nowrap">
                    Node.js ESM CLI
                  </span>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Untuk memindahkan data historis tanpa risiko transfer manual DBeaver, dibuat CLI Node.js mandiri (<code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">run</code>, <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">extract</code>, <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">load</code>, <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">verify</code>, <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">clone</code>) yang menangani konversi auto-increment <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">INT</code> → <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">UUID</code>, dekripsi AES-256-CBC saat lookup user PostgreSQL, pemecahan 3 tabel MySQL ke 7 tabel <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">trn_board_*</code>, kalkulasi ulang status dokumen asli, serta mode <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">--dry-run</code>.
                </p>
              </div>
            </section>

            {/* ======================================================== */}
            {/* SECTION 6: TAKEAWAYS                                     */}
            {/* ======================================================== */}
            <section id="takeaways" className="space-y-5 scroll-mt-10">
              <h2 className="text-2xl font-bold tracking-tight text-neutral-900 border-b border-neutral-200 pb-3">
                06. Kesimpulan Rekayasa &amp; Nilai Tambah
              </h2>

              <div className="space-y-4 my-6">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:border-neutral-300 shadow-xs">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                        Takeaway 01 // Pragmatic Migration
                      </span>
                      <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5 flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 text-blue-600" />
                        Isolasi 1 Service yang Benar Lebih Bernilai dari Rewrite Massal
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed mt-2">
                    Dengan membatasi scope pada 1 service yang benar-benar menjadi bottleneck, mengisolasi tabel transaksi (<code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">trn_board_*</code>), dan menjaga kontrak JSON identik, migrasi bisa teruji penuh tanpa risiko merusak 11 microservice lain maupun mengubah kode frontend.
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:border-neutral-300 shadow-xs">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                        Takeaway 02 // Query Discipline &amp; Runtime
                      </span>
                      <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-500" />
                        Menghilangkan N+1 Lebih Berdampak dari Sekadar Ganti Bahasa
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed mt-2">
                    Benchmark real PostgreSQL membuktikan bahwa lonjakan <strong>14.1×</strong> pada endpoint <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">buckets</code> bukan hanya soal Node.js vs JVM, tetapi juga hasil disiplin query SQL eksplisit (Kysely), partial index <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">Waiting</code>, dan invalidasi cache <code className="text-xs font-mono bg-zinc-100 px-1 py-0.5 rounded text-zinc-800">O(1)</code> berbasis epoch.
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:border-neutral-300 shadow-xs">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                        Takeaway 03 // Defense-in-Depth
                      </span>
                      <h3 className="text-lg font-bold text-neutral-900 tracking-tight mt-0.5 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        Standar Keamanan &amp; Verifikasi Sebelum Cutover
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed mt-2">
                    Setiap klaim parity dan keamanan didukung bukti otomatis: 39/39 unit/OWASP tests, 26/26 live E2E parity checks, 20/20 read-only judge, kontrol S1–S8, serta race-condition guard transaksional yang teruji di database nyata.
                  </p>
                </div>
              </div>

              {/* Back to Home Action Footer */}
              <div className="pt-8 border-t border-neutral-200 flex items-center justify-between">
                <Link
                  href="/#selected-work"
                  className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-neutral-900 hover:text-neutral-600 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Ringkasan Portofolio</span>
                </Link>
                <a
                  href="#context"
                  className="text-xs font-mono text-neutral-400 hover:text-neutral-700 transition-colors"
                >
                  Back to Top ↑
                </a>
              </div>
            </section>
          </article>
        </div>
      </main>
    </div>
  );
}
