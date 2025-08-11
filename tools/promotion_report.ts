#!/usr/bin/env -S deno run --allow-read
/**
 * Promotion report generator (lightweight, no writes):
 * - Reads knowledge/graph/*.jsonl (ignored from git) if present
 * - Aggregates observations by entityName
 * - Detects aging (>7 days) draft observations
 * - Counts duplicate (non byte-identical) contents per entity
 * - Emits markdown summary to stdout
 */

const GLOB_DIR = "knowledge/graph";
const FILE_PATTERN = /\.jsonl$/;
const NOW = new Date();
const DAY_MS = 24 * 60 * 60 * 1000;
const AGING_DAYS = 7;

interface EntityRec {
  name: string;
  entityType?: string;
}
interface RelationRec {
  from: string;
  to: string;
  relationType: string;
}
interface ObservationRec {
  entityName: string;
  content: string;
  ts?: string;
  status?: string;
}

type AnyRec =
  | (EntityRec & { recordType: "entity"; observations?: string[] })
  | (RelationRec & { recordType: "relation" })
  | (ObservationRec & { recordType: "observation" })
  | Record<string, unknown>;

async function readLines(path: string): Promise<string[]> {
  try {
    return (await Deno.readTextFile(path)).split("\n").filter((l) =>
      l.trim() !== ""
    );
  } catch {
    return [];
  }
}

async function loadAll(): Promise<AnyRec[]> {
  const entries: AnyRec[] = [];
  for await (const dirEntry of Deno.readDir(GLOB_DIR)) {
    if (dirEntry.isFile && FILE_PATTERN.test(dirEntry.name)) {
      const lines = await readLines(`${GLOB_DIR}/${dirEntry.name}`);
      for (const line of lines) {
        try {
          entries.push(JSON.parse(line));
        } catch { /* ignore malformed */ }
      }
    }
  }
  return entries;
}

function isObs(r: AnyRec): r is ObservationRec & { recordType: "observation" } {
  return typeof (r as Record<string, unknown>)?.["recordType"] === "string" &&
    (r as { recordType?: string }).recordType === "observation";
}
function isEntity(
  r: AnyRec,
): r is EntityRec & { recordType: "entity"; observations?: string[] } {
  return typeof (r as Record<string, unknown>)?.["recordType"] === "string" &&
    (r as { recordType?: string }).recordType === "entity";
}

function ageDays(ts?: string): number | undefined {
  if (!ts) return undefined;
  const d = new Date(ts);
  if (isNaN(d.getTime())) return undefined;
  return (NOW.getTime() - d.getTime()) / DAY_MS;
}

function generateReport(records: AnyRec[]): string {
  const entities = new Map<string, { type?: string; inlineObs: string[] }>();
  const obsByEntity = new Map<string, ObservationRec[]>();

  for (const r of records) {
    if (isEntity(r)) {
      const existing = entities.get(r.name) || { inlineObs: [] as string[] };
      existing.type = r.entityType || existing.type;
      if (r.observations) existing.inlineObs.push(...r.observations);
      entities.set(r.name, existing);
    } else if (isObs(r)) {
      const list = obsByEntity.get(r.entityName) || [];
      list.push(r);
      obsByEntity.set(r.entityName, list);
    }
  }

  const md: string[] = [];
  md.push("# Promotion Report");
  md.push(`Generated: ${NOW.toISOString()}`);
  md.push("");
  md.push("## Summary");
  md.push(`Total entities: ${entities.size}`);
  let obsTotal = 0;
  obsByEntity.forEach((v) => obsTotal += v.length);
  md.push(`Total standalone observations: ${obsTotal}`);
  md.push("");

  md.push("## Entities Detail");
  for (const [name, meta] of entities.entries()) {
    const obsList = obsByEntity.get(name) || [];
    const contents = obsList.map((o) => o.content).concat(meta.inlineObs);
    const freqMap = new Map<string, number>();
    contents.forEach((c) => freqMap.set(c, (freqMap.get(c) || 0) + 1));
    const aging = obsList.filter((o) => {
      const a = ageDays(o.ts);
      return a !== undefined && a > AGING_DAYS &&
        (!o.status || o.status === "draft");
    });
    md.push(`### ${name}`);
    md.push(`- Type: ${meta.type || "UNKNOWN"}`);
    md.push(`- Total observations: ${contents.length}`);
    if (aging.length) {
      md.push(`- Aging (>${AGING_DAYS}d) unpromoted: ${aging.length}`);
    }
    const duplicates = [...freqMap.entries()].filter(([, n]) => n > 1);
    if (duplicates.length) {
      md.push(`- Duplicate (non-pruned) facts: ${duplicates.length}`);
    }
    md.push("");
    md.push("Observations:");
    contents.forEach((c) => {
      const count = freqMap.get(c)!;
      const tag = count > 1 ? ` (x${count})` : "";
      md.push(`- ${c}${tag}`);
    });
    if (aging.length) {
      md.push("Aging items:");
      aging.forEach((o) =>
        md.push(`- ${o.content} (age ~${ageDays(o.ts)?.toFixed(1)}d)`)
      );
    }
    md.push("");
  }

  const orphanObs = [...obsByEntity.entries()].filter(([name]) =>
    !entities.has(name)
  );
  if (orphanObs.length) {
    md.push("## Orphan Observations (missing entity)");
    for (const [entityName, list] of orphanObs) {
      md.push(`### ${entityName}`);
      list.forEach((o) => md.push(`- ${o.content}`));
    }
  }

  return md.join("\n");
}

const data = await loadAll();
if (data.length === 0) {
  console.log(
    "# Promotion Report\n(No JSONL records found under knowledge/graph)",
  );
  Deno.exit(0);
}
console.log(generateReport(data));
