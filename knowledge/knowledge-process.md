# Knowledge Process (MCP Memory–Integrated Guide)

This guide operationalizes the 3‑Layer Knowledge Model using the MCP Memory
Server tools (`create_entities`, `add_observations`, `create_relations`,
`search_nodes`, `open_nodes`, `read_graph`, deletion tools). Invariant summary
remains in `.github/copilot-instructions.md`. This file is intentionally
procedural and can evolve.

## 0. Purpose

Capture and structure emergent tacit knowledge from conversations and
implementation with low friction and high fidelity to improve future agent
decision quality.

## 1. Layer Definitions

- Layer 1 Ephemeral Graph (DRAFT)
  - AGGRESSIVE CAPTURE: Dump EVERYTHING that might help later: micro facts,
    heuristics, tiny workflow steps (e.g. "run deno task fix before PR", "JSDoc
    must sit above method"), partial / conflicting hypotheses, open questions.
  - No taxonomy / categorization thinking at capture time; pick any reasonable
    entityType or even reuse one; refinement happens during promotion.
  - Storage: line‑delimited JSON (JSONL) via memory server tools (one object
    per line, never manual edit).
  - Redundancy: Non‑byte‑identical duplication is GOOD (salience signal); NEVER
    prune or dedupe early.
  - Mutation: Prefer append new observation with context instead of deletion
    (except PII/error). Corrections reference earlier observation.
  - Aging: entries older than 7 days without promotion review are flagged for
    review.
- Layer 2 Stable Knowledge (Markdown)
  - Curated, consolidated, contradiction‑free.
  - Derived from Layer 1 via Promotion. Source of truth for evolving
    (non‑invariant) rules (runtime-guidelines, development-plan, api-mapping,
    etc.).
- Layer 3 Invariant Guide
  - `.github/copilot-instructions.md`; only timeless contracts; no volatile
    workflow specifics.

## 2. Storage Model & Mapping to MCP Tools

We now treat the MCP memory server as the canonical Ephemeral Graph interface.
Under the hood it persists line‑delimited JSONL; we no longer hand‑edit the
JSONL file. All mutations MUST go through tools.

Mapping:

- Entity → `create_entities`
- Observation append → `add_observations`
- Relation → `create_relations`
- Read whole graph → `read_graph`
- Focused query → `search_nodes`
- Fetch specific subset → `open_nodes`
- Prune / hygiene → `delete_*` tools (rare; prefer superseding instead of
  deletion unless PII / clear error)

Local JSONL (ignored by git) now considered an implementation detail; do not
modify manually.

Objects are still conceptually discriminated by `recordType` (internal), but
operationally you supply tool arguments per schema.

### 2.1 Entity Creation (`create_entities`)

Use when a new conceptual node first appears. Input shape excerpt:

```
{
  "entities": [
    { "name": "Socket_Ack_Id", "entityType": "CONCEPT", "observations": ["Ack ids monotonic wrap modulo 2^31"] }
  ]
}
```

Rules:

- `name` Pascal_Snake; stable handle (avoid later renames; if semantics shift
  create a new entity + relation `supersedes`).
- `entityType` from taxonomy (Section 3) unless extending during promotion.
- Initial quick notes can go into `observations` array OR be added later via
  `add_observations`.

### 2.2 Observation Append (`add_observations`)

Add atomic facts, decisions, questions, risks.

```
{
  "observations": [
    { "entityName": "Socket_Ack_Id", "contents": ["Collision avoidance via linear probe on in-flight map"] }
  ]
}
```

Guidelines:

- One fact per string; keep < 140 chars if possible.
- Use prefixes: `PENDING:` for open, `DECIDED:` optional when finalizing (will
  be summarized during promotion), `RISK:` for risk item if not using a
  dedicated RISK entity.
- If superseding an earlier fact: add a new observation
  `SUPERCEDES: <short excerpt or hash>` rather than delete.

### 2.3 Relation Creation (`create_relations`)

Link entities with active voice relation types.

```
{
  "relations": [
    { "from": "Ack_Id_Counter", "to": "Socket_Ack_Id", "relationType": "refines" }
  ]
}
```

Suggested core relationType set: `refines`, `implements`, `influences`,
`depends_on`, `supersedes`, `clarifies`.

### 2.4 Reading & Query

- Full snapshot: `read_graph` (expensive context; use sparingly).
- Fuzzy search: `search_nodes { "query": "ack" }` (names, types, observation
  text).
- Targeted open:
  `open_nodes { "names": ["Socket_Ack_Id", "Reconnection_Backoff"] }`.

### 2.5 Hygiene / Deletions

Use `delete_*` only for:

- Erroneous PII / accidental disclosure
- Truly mistaken entity (very early) before any dependency; otherwise prefer
  `supersedes` relation.

## 3. EntityType Taxonomy (Initial)

- CONCEPT: Architectural or domain concept (e.g., `Ack_Id_Counter`).
- DECISION: Chosen approach with rationale pending or finalized.
- QUESTION: Open inquiry needing investigation.
- RULE: Normative rule (e.g., formatting, retry formula) pre‑curation.
- TODO: Action item (will usually turn into issue / code change then retired or
  linked).
- FACT: Simple stable fact (e.g., protocol version constant discovered).
- RISK: Identified risk / uncertainty. (Extend only during promotion if
  unmappable item appears.)

## 4. Promotion Workflow (Minimal Checklist w/ Tools)

Trigger: MUST before creating a PR; MAY on request after significant resolution
(decision finalized, major refactor concluded, important bug fixed).

Checklist:

1. Retrieve working set:

- Prefer targeted: `search_nodes { "query": "" }` with empty or broad substring
  OR `read_graph` if size manageable.

2. Cluster duplicates (manual or LLM summarization). Do NOT call deletion tools
   for semantic duplicates.
3. For each cluster:

- Write curated summary into appropriate `knowledge/*.md`.
- If an earlier observation is replaced: add `add_observations` with `contents`:
  ["SUPERCEDES: <short excerpt>"] referencing the newer context.

4. Contradiction resolution: if conflicting DECISION/RULE content, record final
   decision via `add_observations` (e.g.,
   `DECIDED: Use exponential backoff w/ +/-15% jitter`). Optionally create a new
   DECISION entity if scope broad.
5. Taxonomy gap? Create a DECISION observation noting:
   `PENDING: New EntityType CANDIDATE <NAME>`; extend taxonomy here after
   acceptance.
6. Record promotion tagging (lightweight): for each promoted entity add
   observation `PROMOTED: <YYYY-MM-DD>` using `add_observations` (no status
   field needed unless later supported).
7. Update docs and open PR.

Optional automated help: run `deno run tools/promotion_report.ts` locally to
view frequency & aging; map frequent items first.

## 5. Aging & Review (7-Day Rule)

- Nightly / pre-promotion pass: list observations with `status` absent or
  `draft` and `ts` older than 7 days.
- For each: either promote, mark deprecated, or refresh (`content` update via
  new observation referencing old id with relationType `clarifies`).

## 6. Duplication Policy

- Accept all non byte-identical duplicates.
- Exact byte-for-byte duplicates MAY be skipped to save space but not required.
- Promotion uses duplication count as implicit importance weight.

## 7. Tooling Notes

- Prefer `search_nodes` over `read_graph` for focused context to reduce token
  noise.
- `open_nodes` after a search to pull exact entities for deep inspection before
  editing docs.
- Promotion frequency heuristic: if `promotion_report` shows >5 aging
  observations or >3 duplicates for a concept → propose promotion.
- `delete_*` tools last resort (see 2.5).
- Local helper: `tools/promotion_report.ts` (stdout Markdown; frequency & aging)
  – run before promotion checklist.

## 8. Authoring Heuristics (Agent Instructions)

When capturing:
  - Bias toward capture over curation; zero penalties for "too small" facts.

- One fact per observation line.
- Use present tense for RULE & FACT, future tense for TODO.
- Keep under ~140 chars unless precision requires more.
- Prefer concrete nouns over pronouns ("ack counter" vs "it").
  - If you hesitate whether to record something, record it.
- If uncertain, prefix `PENDING:` inside content.

## 9. Example Tool Interaction Flow

1. Create concept entity + initial fact:

```
create_entities {
  "entities": [
    { "name": "Reconnection_Backoff", "entityType": "CONCEPT", "observations": ["Base 250ms * 2^(attempt-1) cap 10s"] }
  ]
}
```

2. Add jitter observation:

```
add_observations { "observations": [ { "entityName": "Reconnection_Backoff", "contents": ["Jitter +/-15% uniform"] } ] }
```

3. Finalize decision:

```
create_entities { "entities": [ { "name": "Backoff_Decision_2025_08_11", "entityType": "DECISION", "observations": ["DECIDED: Exponential w/ jitter adopted"] } ] }
```

4. Link refinement:

```
create_relations { "relations": [ { "from": "Backoff_Decision_2025_08_11", "to": "Reconnection_Backoff", "relationType": "refines" } ] }
```

5. Search later:

```
search_nodes { "query": "backoff" }
```

6. Promotion tag after merging docs:

```
add_observations { "observations": [ { "entityName": "Reconnection_Backoff", "contents": ["PROMOTED: 2025-08-18"] } ] }
```

## 10. Open Improvement Ideas

- Automated clustering (embeddings) for duplicate grouping.
- Importance scoring = f(frequency, recency, entityType weight).
- Visualization: generate Mermaid graph from entities/relations.

## 11. Change Policy

- Modify taxonomy carefully: changes ripple into promotion tooling.
- Moving a rule from here to invariant guide requires: (a) stability
  demonstrated over 2+ promotion cycles AND (b) high criticality.

---

Status: MCP-INTEGRATED DRAFT
