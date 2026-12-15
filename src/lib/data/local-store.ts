import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { createInitialSeedData, type LocalStoreData } from "./seed-data";

function resolveDataDir(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "tdd-data");
  }
  try {
    fs.accessSync(process.cwd(), fs.constants.W_OK);
    return path.join(process.cwd(), ".tdd-data");
  } catch {
    return path.join(os.tmpdir(), "tdd-data");
  }
}

const DATA_DIR = resolveDataDir();
const STORE_PATH = path.join(DATA_DIR, "store.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

function ensureDataDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function readLocalStore(): LocalStoreData {
  ensureDataDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialSeedData();
    writeLocalStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    return JSON.parse(raw) as LocalStoreData;
  } catch {
    const fallback = createInitialSeedData();
    writeLocalStore(fallback);
    return fallback;
  }
}

export function writeLocalStore(data: LocalStoreData): void {
  ensureDataDirs();
  const tmpPath = path.join(DATA_DIR, `store.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, STORE_PATH);
}

export function mutateLocalStore<T>(fn: (store: LocalStoreData) => T): T {
  const store = readLocalStore();
  const result = fn(store);
  writeLocalStore(store);
  return result;
}

export function saveLocalUpload(fileName: string, buffer: Buffer): { storagePath: string } {
  ensureDataDirs();
  const safeBase = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeBase}`;
  const fullPath = path.join(UPLOADS_DIR, key);
  fs.writeFileSync(fullPath, buffer);
  return { storagePath: key };
}

export function readLocalUpload(storagePath: string): Buffer | null {
  const safePath = path.basename(storagePath);
  const fullPath = path.join(UPLOADS_DIR, safePath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}

/**
 * Generates a valid minimal PDF binary containing title, author, abstract, and institutional header
 * when a seeded demonstration publication has not yet had a custom PDF uploaded.
 */
export function buildDemonstrationPdfBuffer(params: {
  title: string;
  author: string;
  abstract: string;
  year: number;
  doi?: string | null;
}): Buffer {
  const clean = (str: string) => str.replace(/[()\\]/g, "").slice(0, 110);
  const lines = [
    "THUGGEE AND DACOITY DEPARTMENT (TDD) — INSIGHT UNVEILED.",
    "----------------------------------------------------------------",
    `Title: ${clean(params.title)}`,
    `Author: ${clean(params.author)}`,
    `Year: ${params.year}${params.doi ? ` | DOI: ${clean(params.doi)}` : ""}`,
    "----------------------------------------------------------------",
    "Abstract:",
    clean(params.abstract.slice(0, 100)),
    clean(params.abstract.slice(100, 200)),
    clean(params.abstract.slice(200, 300)),
    "----------------------------------------------------------------",
    "Independent Research & Strategic Analysis Platform.",
    "Demonstration archival PDF generated for publication download verification.",
  ];

  const textOps = lines
    .map((line, idx) => `BT /F1 ${idx === 0 ? 13 : 10} Tf 50 ${750 - idx * 20} Td (${line}) Tj ET`)
    .join("\n");

  const streamContent = textOps;
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${Buffer.byteLength(streamContent, "utf8")} >> stream\n${streamContent}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj + "\n";
  }
  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}
