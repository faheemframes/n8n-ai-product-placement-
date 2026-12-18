# SUCKSI — AI Product Placement Pipeline (n8n)

A modular, GitHub-ready **n8n automation project** demonstrating a three-stage AI product placement pipeline for **SUCKSI**, an energy lollipop consumer brand.

Submit a product image URL, a lifestyle scene URL, and a product description. A real **n8n webhook workflow** validates the request, runs Scene Analysis, engineers a brand-preserving image-editing prompt, and produces a structured editing brief — with optional live LLM / image-editing API integration and **honest deterministic mock mode** enabled by default.

---

## Live Preview (Rendered from Real `n8n@2.50.16`)

All screenshots below were captured directly from the React frontend connected to a live local **`n8n@2.50.16`** instance running [`workflows/sucksi-product-placement.json`](workflows/sucksi-product-placement.json).

### Stage 1 — Scene Analyst
Extracts environment, lighting profile, camera angle, perspective, depth of field, and ranked empty placement zones (`96%` / `80%` match bars).

![Stage 1 — Scene Analyst](docs/screenshots/02-stage1-scene-analyst.png)

### Stage 2 — Prompt Engineer
Generates a brand-locked editing prompt (preserving SUCKSI identity, proportions, packaging, colors, and readable wordmark) with provider tabs for **Master Prompt**, **Flux Kontext**, and **OpenAI Image**, plus a negative prompt.

![Stage 2 — Prompt Engineer](docs/screenshots/03-stage2-prompt-engineer.png)

### Stage 3 — Image Editor (Honest Editing Brief)
Produces transform specs, mask instructions, compositing/blending steps, and an art-direction QA checklist. Explicitly displays **`pending_image_edit`** (never fakes an edited image) when no image-editing API is configured.

![Stage 3 — Image Editor](docs/screenshots/04-stage3-image-editor.png)

| Initial Workbench State | Raw Workflow Response JSON |
| :---: | :---: |
| ![Studio Ready State](docs/screenshots/01-studio-ready.png) | ![Raw JSON Contract Drawer](docs/screenshots/05-raw-json-contract.png) |

---

## Architecture

```mermaid
flowchart LR
    UI["React + TS Frontend\n(or curl / Postman)"] -->|POST JSON| WH["Webhook Trigger\n/webhook/sucksi-product-placement"]
    WH --> VAL["Validate Input\n(Code Node)"]
    VAL --> IFV{"Input Valid?"}
    IFV -->|No| R400["Respond 400\nvalidation_failed"]
    IFV -->|Yes| IFL{"Use Live LLM?"}
    IFL -->|Yes| LLM["Scene Analyst\n(HTTP LLM API)"]
    LLM --> NORM["Normalize Scene\n(Code Node)"]
    IFL -->|No / Mock| MOCK["Scene Analyst\n(Mock Mode)"]
    NORM --> PE["Prompt Engineer\n(Code Node)"]
    MOCK --> PE
    PE --> BRIEF["Image Editor\n(Brief Builder)"]
    BRIEF --> IFE{"Image Edit API\nConfigured?"}
    IFE -->|Yes| EDIT["Image Editor\n(Provider API)"]
    EDIT --> FML["Format Response\n(completed / failed)"]
    IFE -->|No / Mock| FMP["Format Response\n(pending_image_edit)"]
    FML --> R200["Respond 200\nStructured JSON"]
    FMP --> R200
```

### What Each Stage Does

| Stage | n8n Node(s) | Responsibility |
| --- | --- | --- |
| **0. Trigger & Validation** | `Webhook Trigger`, `Validate Input`, `Input Valid?`, `Respond 400` | Accepts `POST` JSON (`product_image_url`, `scene_image_url`, `product_description`, `brand_name`), validates HTTP URLs and lengths, resolves env flags (`MOCK_MODE`, API keys), and returns HTTP `400` on invalid input. |
| **1. Scene Analyst** | `Use Live LLM API?`, `Scene Analyst (LLM API)`, `Normalize Scene Analysis (Live)`, `Scene Analyst (Mock Mode)` | Extracts environment, lighting (type, direction, color temperature, intensity, shadow quality), camera angle, composition, perspective, empty placement zones with suitability scores, and visual style palette. Runs deterministically in mock mode or calls any OpenAI-compatible vision LLM endpoint when configured. |
| **2. Prompt Engineer** | `Prompt Engineer` | Combines `scene_analysis` and `product_description` into a locked multi-clause editing prompt (`master_prompt`, `negative_prompt`, `preservation_checklist`, and provider variants for Generic, Flux Kontext, and OpenAI GPT-Image) designed to preserve SUCKSI packaging, proportions, colors, and readable branding. |
| **3. Image Editor** | `Image Editor (Brief Builder)`, `Image Edit API Configured?`, `Image Editor (Provider API)`, `Format Response (Pending / Live Edit)` | Builds a structured compositing brief (transform, mask instructions, blending steps, QA checklist, secret-free API payload preview). Only calls an external image editing provider when `MOCK_MODE=false` and credentials are configured; otherwise returns `execution_status: "pending_image_edit"` and `output_image_url: null`. |

---

## Core Concepts (Beginner Guide)

- **Webhook:** A URL that waits for an HTTP request (here, `POST /webhook/sucksi-product-placement`). When your React app or `curl` sends JSON to that URL, n8n starts executing the workflow.
- **Trigger:** The first node in a workflow (`Webhook Trigger`). Nothing runs until the trigger fires.
- **Nodes:** Individual building blocks in n8n. Each node receives JSON items, transforms them or calls an API, and outputs JSON items to the next node.
- **Data Passing:** In n8n, nodes pass data as arrays of items (`[{ json: { ... } }]`). Inside Code nodes you read the previous node with `$input.first().json` and reference earlier nodes by name with `$('Validate Input').first().json`.
- **APIs & Environment Variables:** Optional external LLM and image-editing APIs are called using `HTTP Request` nodes. API keys live in `.env` and are read via `$env.LLM_API_KEY` / `$env.IMAGE_EDIT_API_KEY` — **never hardcoded** in the workflow JSON or frontend.
- **Honest Mock Mode:** By default, `MOCK_MODE=true`. No paid API calls are made, and the response explicitly reports `execution_status: "pending_image_edit"` with `output_image_url: null` instead of faking an edited image.

---

## Repository Structure

```text
sucksi-ai-product-placement/
├── .env.example                       # Optional API & runtime env vars template
├── .gitignore
├── docker-compose.yml                 # Local n8n container setup
├── package.json                       # Convenience scripts for tests, frontend, Docker
├── workflows/
│   └── sucksi-product-placement.json  # Real importable n8n workflow JSON
├── docs/
│   └── screenshots/                   # Real rendered screenshots from live n8n
├── samples/
│   └── sucksi-requests.json           # SUCKSI energy lollipop sample test payloads
├── scripts/
│   ├── test-workflow.mjs              # Contract tests executing real workflow Code nodes
│   └── run-workflow-local.mjs         # Optional Docker/n8n-free fallback JSON runner
└── frontend/                          # React + TypeScript + Tailwind v4 studio UI
    ├── vite.config.ts                 # Proxies /webhook -> http://localhost:5678
    └── src/
        ├── App.tsx
        ├── types.ts
        ├── data/samples.ts
        ├── lib/api.ts
        ├── lib/validation.ts
        └── components/
            ├── Header.tsx
            ├── PipelineStepper.tsx
            ├── RequestForm.tsx
            ├── StageResults.tsx
            └── JsonDrawer.tsx
```

---

## Quick Start (Local)

### 1. Configure Environment Variables

```bash
cp .env.example .env
```

Mock mode is enabled by default (`MOCK_MODE=true`), so no API keys are required to run locally.

### 2. Start n8n with Docker Compose

```bash
docker compose up -d
docker compose logs -f n8n
```

> **Running without Docker?** You can run the real `n8n` CLI natively on **Node 24 LTS** (`isolated-vm` requires Node 24, not Node 25):
> ```bash
> npm install -g n8n
> export N8N_USER_FOLDER="$PWD/.n8n" N8N_BLOCK_ENV_ACCESS_IN_NODE=false MOCK_MODE=true
> n8n import:workflow --input=workflows/sucksi-product-placement.json
> n8n publish:workflow --id=sucksi-ai-product-placement
> n8n start
> ```
> Or run `npm run runner:local` to exercise the workflow Code nodes directly without installing n8n or Docker (mock/brief nodes only).

Open n8n in your browser at **http://localhost:5678**.

### 3. Import & Activate the Workflow

1. In n8n, click **Workflows → Add workflow** (or the `⋮` menu → **Import from File**).
2. Select [`workflows/sucksi-product-placement.json`](workflows/sucksi-product-placement.json).
3. Review the nodes (Webhook Trigger → Validate Input → Scene Analyst → Prompt Engineer → Image Editor → Respond 200).
4. Toggle the workflow switch in the top-right corner to **Active**.

### 4. Test the Webhook Directly with `curl`

```bash
curl -X POST http://localhost:5678/webhook/sucksi-product-placement \
  -H "Content-Type: application/json" \
  -d '{
    "product_image_url": "https://images.unsplash.com/photo-1575224300306-1b8da36134ec?auto=format&fit=crop&w=900&q=80",
    "scene_image_url": "https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1200&q=80",
    "product_description": "SUCKSI Electric Citrus energy lollipop in a matte black wrapper with neon lime lightning-bolt logo and bold white SUCKSI wordmark.",
    "brand_name": "SUCKSI",
    "mock_mode": true
  }' | jq .
```

### 5. Install & Start the Frontend

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

Open **http://localhost:5173**, pick a SUCKSI preset, and click **Run Placement Pipeline**.

---

## Automated Tests

Run the workflow contract tests (validates workflow JSON structure, connections, secret hygiene, input validation, mock pipeline outputs, and live response formatting by executing the real JavaScript inside `workflows/sucksi-product-placement.json`):

```bash
npm test
```

Once Docker/n8n is running and the workflow is Active, test against the live webhook:

```bash
npm run test:live
```

Typecheck and build the frontend:

```bash
npm --prefix frontend run typecheck
npm --prefix frontend run build
```

---

## Enabling Live APIs (Optional)

In `.env`:

```env
MOCK_MODE=false

# Stage 1: OpenAI-compatible vision LLM endpoint
LLM_API_URL=https://api.openai.com/v1/chat/completions
LLM_API_KEY=your_key_here
LLM_MODEL=gpt-4o-mini

# Stage 3: Image editing provider endpoint (returns output_image_url)
IMAGE_EDIT_PROVIDER=your-provider-name
IMAGE_EDIT_API_URL=https://your-provider.example/v1/edit
IMAGE_EDIT_API_KEY=your_key_here
IMAGE_EDIT_MODEL=your-edit-model
```

Restart n8n after updating `.env`:

```bash
docker compose up -d --force-recreate
```

> **Note:** If `IMAGE_EDIT_API_URL` / `IMAGE_EDIT_API_KEY` are left blank, the workflow still safely returns `execution_status: "pending_image_edit"` and `output_image_url: null`.

---

## API Contract

### Request Body (`POST /webhook/sucksi-product-placement`)

```json
{
  "product_image_url": "https://example.com/product.png",
  "scene_image_url": "https://example.com/scene.jpg",
  "product_description": "SUCKSI Electric Citrus energy lollipop...",
  "brand_name": "SUCKSI",
  "mock_mode": true
}
```

### Response Body (`HTTP 200`)

```json
{
  "execution_status": "pending_image_edit",
  "status_message": "Running in mock mode (MOCK_MODE=true). No external image editing API was called. Scene analysis, prompt, and editing brief are ready for provider execution.",
  "mock_mode": true,
  "pipeline_meta": {
    "workflow_name": "sucksi-ai-product-placement",
    "execution_id": "sucksi_...",
    "timestamp": "2026-12-19T00:00:00.000Z",
    "brand_name": "SUCKSI",
    "stages_completed": [
      "input_validation",
      "scene_analyst",
      "prompt_engineer",
      "image_editor_brief"
    ]
  },
  "scene_analysis": { "...": "..." },
  "generated_prompt": { "...": "..." },
  "editing_instructions": { "...": "..." },
  "output_image_url": null
}
```

Invalid payloads return **`HTTP 400`** with `execution_status: "validation_failed"` and a `validation_errors` array.
