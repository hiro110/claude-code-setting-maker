# Implementation Plan: Claude Code Settings Generator (AI-Powered)

## Overview

Build a single-page web application that uses the Anthropic API to generate Claude Code configuration files (Skills, Custom Agents, Hooks, Settings) from natural language descriptions. Users select an extension type, choose a model, write a brief description of what they want, and receive a fully formed configuration file that they can preview, refine via a structured form, and download. The server handles all API communication; the client never sees the API key.

## Requirements

- **R1**: Users select an extension type (Skill / Custom Agent / Hook / Settings) from a dropdown
- **R2**: Users select a model (Opus 4.6 / Sonnet 4.5 / Haiku 4.5) from a dropdown
- **R3**: Users describe what they want in a textarea and click "Generate"
- **R4**: Server-side API route calls Anthropic API with type-specific prompts, parses and validates the response, and returns the generated config
- **R5**: Right panel displays the generated file with syntax highlighting (Monaco Editor, read-only)
- **R6**: Users can download the generated file with one click
- **R7**: Right panel includes a usage guide explaining where to place the file and how to use it
- **R8**: Users can switch to a structured form view to manually adjust fields after AI generation
- **R9**: Rate limiting on the generation endpoint to prevent abuse
- **R10**: API key stored exclusively in server-side environment variables
- **R11**: Zod validation of all inputs (request body) and outputs (AI-generated content)
- **R12**: Immutable state management, all files under 800 lines, all functions under 50 lines
- **R13**: 80%+ test coverage (unit, integration, E2E)

## Architecture Changes (from Original Plan)

| Aspect | Original Plan | Revised Plan |
|--------|--------------|-------------|
| Pages | 6 pages (home, settings, agents, commands, skills, bundle) | 1 page (single unified generator) |
| Core mechanism | Manual form-based creation | AI generation from natural language + optional form refinement |
| Backend | No API routes | `/api/generate` route with Anthropic API integration |
| Extension types | Settings, Agents, Commands, Skills | Settings, Custom Agents, Hooks, Skills (Commands removed, Hooks added as standalone) |
| Config types | 4 separate feature modules | 1 unified generation pipeline with 4 prompt templates |
| File count | ~80+ files | ~40 files |
| Complexity center | Form components | Prompt engineering + API integration |

## Project Structure

```
/Users/hiro110/workspace/claude-code-setting-maker/
├── .github/
│   └── workflows/
│       └── ci.yml
├── public/
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── layout.tsx                          # Root layout
│   │   ├── page.tsx                            # Single-page app (generator)
│   │   └── api/
│   │       └── generate/
│   │           └── route.ts                    # POST /api/generate
│   │
│   ├── components/
│   │   ├── ui/                                 # shadcn/ui (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── label.tsx
│   │   │   ├── select.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── separator.tsx
│   │   │   └── toast.tsx
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx                   # App title bar
│   │   │   └── SplitPane.tsx                   # Left/right panel layout
│   │   ├── generation/
│   │   │   ├── GenerationForm.tsx              # Left panel: type, model, textarea, button
│   │   │   └── GenerationFormSkeleton.tsx      # Loading skeleton for form
│   │   ├── preview/
│   │   │   ├── PreviewPanel.tsx                # Right panel orchestrator
│   │   │   ├── CodePreview.tsx                 # Monaco read-only preview
│   │   │   ├── UsageGuide.tsx                  # Step-by-step instructions
│   │   │   └── ExportButton.tsx                # Download button
│   │   ├── editor/
│   │   │   ├── FormEditor.tsx                  # Structured form editor (switch mode)
│   │   │   ├── SettingsFormEditor.tsx           # Form fields for settings.json
│   │   │   ├── AgentFormEditor.tsx              # Form fields for agent .md
│   │   │   ├── HookFormEditor.tsx              # Form fields for hook config
│   │   │   └── SkillFormEditor.tsx             # Form fields for skill .md
│   │   └── shared/
│   │       ├── DynamicFieldArray.tsx            # Add/remove field arrays
│   │       └── ErrorBoundary.tsx               # React error boundary
│   │
│   ├── lib/
│   │   ├── anthropic.ts                        # Anthropic SDK client (server-only)
│   │   ├── prompts/
│   │   │   ├── index.ts                        # Prompt registry + versioning
│   │   │   ├── skill.prompt.ts                 # Skill generation prompt
│   │   │   ├── agent.prompt.ts                 # Agent generation prompt
│   │   │   ├── hook.prompt.ts                  # Hook generation prompt
│   │   │   └── settings.prompt.ts              # Settings generation prompt
│   │   ├── parsers/
│   │   │   ├── response-parser.ts              # Parse AI response (extract JSON/MD)
│   │   │   ├── settings.parser.ts              # Parse/validate settings JSON
│   │   │   ├── agent.parser.ts                 # Parse/validate agent MD
│   │   │   ├── hook.parser.ts                  # Parse/validate hook JSON
│   │   │   └── skill.parser.ts                 # Parse/validate skill MD
│   │   ├── generators/
│   │   │   ├── settings.generator.ts           # Reconstruct settings JSON from form
│   │   │   ├── agent.generator.ts              # Reconstruct agent MD from form
│   │   │   ├── hook.generator.ts               # Reconstruct hook JSON from form
│   │   │   └── skill.generator.ts              # Reconstruct skill MD from form
│   │   ├── rate-limiter.ts                     # In-memory rate limiter
│   │   ├── file-utils.ts                       # Download helpers
│   │   ├── frontmatter.ts                      # YAML frontmatter parse/stringify
│   │   ├── json-utils.ts                       # Safe JSON parse/stringify
│   │   └── validation-utils.ts                 # Zod error formatting helpers
│   │
│   ├── schemas/
│   │   ├── generate-request.schema.ts          # Zod: API request body
│   │   ├── generate-response.schema.ts         # Zod: API response body
│   │   ├── settings.schema.ts                  # Zod: settings.json structure
│   │   ├── agent.schema.ts                     # Zod: agent definition
│   │   ├── hook.schema.ts                      # Zod: hook definition
│   │   └── skill.schema.ts                     # Zod: skill definition
│   │
│   ├── types/
│   │   ├── generation.types.ts                 # ExtensionType, ModelSelection, WorkflowState
│   │   ├── settings.types.ts                   # SettingsConfig
│   │   ├── agent.types.ts                      # AgentDefinition
│   │   ├── hook.types.ts                       # HookDefinition
│   │   └── skill.types.ts                      # SkillDefinition
│   │
│   ├── hooks/
│   │   ├── useGeneration.ts                    # Generation workflow state machine
│   │   └── useFormEditor.ts                    # Form editing state
│   │
│   └── __tests__/
│       ├── unit/
│       │   ├── prompts.test.ts
│       │   ├── response-parser.test.ts
│       │   ├── settings.parser.test.ts
│       │   ├── agent.parser.test.ts
│       │   ├── hook.parser.test.ts
│       │   ├── skill.parser.test.ts
│       │   ├── settings.generator.test.ts
│       │   ├── agent.generator.test.ts
│       │   ├── hook.generator.test.ts
│       │   ├── skill.generator.test.ts
│       │   ├── schemas.test.ts
│       │   ├── rate-limiter.test.ts
│       │   ├── file-utils.test.ts
│       │   ├── frontmatter.test.ts
│       │   └── json-utils.test.ts
│       ├── integration/
│       │   ├── generate-api.test.ts             # API route tests
│       │   └── generation-flow.test.ts          # Full generation + parse + validate
│       └── components/
│           ├── GenerationForm.test.tsx
│           ├── PreviewPanel.test.tsx
│           ├── CodePreview.test.tsx
│           ├── UsageGuide.test.tsx
│           ├── FormEditor.test.tsx
│           └── DynamicFieldArray.test.tsx
│
├── e2e/
│   ├── generation-flow.spec.ts                 # Full generation E2E
│   ├── preview-export.spec.ts                  # Preview and download E2E
│   └── form-editing.spec.ts                    # Form refinement E2E
│
├── .env.example
├── .env.local                                  # (gitignored) ANTHROPIC_API_KEY
├── .eslintrc.json
├── .gitignore
├── .prettierrc
├── components.json
├── next.config.ts
├── package.json
├── playwright.config.ts
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

## Implementation Steps

### Phase 1: Project Scaffolding and Foundation (Day 1)

**1.1 Initialize Next.js Project**
- Command: `pnpm create next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`

**1.2 Configure TypeScript Strict Mode**
- Enable: `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters`

**1.3 Install Core Dependencies**
- Runtime: `@anthropic-ai/sdk`, `zod`, `gray-matter`, `@monaco-editor/react`, `react-hook-form`, `@hookform/resolvers`
- Dev: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@vitejs/plugin-react`, `jsdom`, `@playwright/test`, `prettier`, `prettier-plugin-tailwindcss`, `@vitest/coverage-v8`

**1.4 Initialize shadcn/ui**
- Components: button, card, label, select, textarea, tabs, separator, toast

**1.5 Configure Vitest**
- jsdom environment, coverage thresholds at 80%

**1.6 Configure Playwright**
- E2E tests against `localhost:3000`

**1.7 Configure ESLint and Prettier**
- TypeScript rules, single quotes, no semicolons

**1.8 Set Up Environment Variables**
- `.env.example`: `ANTHROPIC_API_KEY=your-key-here`
- `.env.local`: actual key (gitignored)
- Rate limit config: `RATE_LIMIT_MAX_REQUESTS=10`, `RATE_LIMIT_WINDOW_MS=60000`

**1.9 Set Up CI Pipeline**
- GitHub Actions: lint, type-check, test, build, E2E

---

### Phase 2: Types, Schemas, and Validation (Day 2)

**2.1 Define Core TypeScript Types**
- `generation.types.ts`: ExtensionType, ModelSelection, WorkflowState, GenerateRequest, GenerateResponse
- `settings.types.ts`: SettingsConfig, HookRule, HookAction
- `agent.types.ts`: AgentDefinition
- `hook.types.ts`: HookConfig
- `skill.types.ts`: SkillDefinition

**2.2 Create Zod Validation Schemas**
- `generate-request.schema.ts`: Validate API request body
- `settings.schema.ts`: Validate settings.json structure
- `agent.schema.ts`: Validate agent definition
- `hook.schema.ts`: Validate hook config
- `skill.schema.ts`: Validate skill definition

**2.3 Write Tests for Schemas (TDD RED)**
- Test valid inputs, missing fields, invalid formats, edge cases

**2.4 Build Shared Utility Functions**
- `frontmatter.ts`: Parse/stringify YAML frontmatter
- `json-utils.ts`: Safe JSON parse with Zod validation
- `file-utils.ts`: Download file helper
- `validation-utils.ts`: Format Zod errors

**2.5 Write Tests for Utilities (TDD RED)**
- Comprehensive tests for each utility

---

### Phase 3: Prompt Engineering and API Integration (Day 2-3)

**3.1 Create Anthropic Client**
- `anthropic.ts`: Initialize Anthropic SDK (server-only)

**3.2 Design Prompt Templates**
- `skill.prompt.ts`: Skill generation prompt with examples from `/Users/hiro110/.claude/skills/`
- `agent.prompt.ts`: Agent generation prompt with examples from `/Users/hiro110/.claude/agents/`
- `hook.prompt.ts`: Hook generation prompt with hook documentation
- `settings.prompt.ts`: Settings generation prompt with examples from `/Users/hiro110/.claude/settings.json`

Each prompt includes:
- System prompt explaining Claude Code format
- Few-shot examples from real configs
- Output format instructions (JSON/Markdown)
- Structured output rules

**3.3 Write Tests for Prompt Construction (TDD RED)**
- Verify prompts include description, format docs, examples

**3.4 Build Response Parser**
- `response-parser.ts`: Strip code fences, infer filename, detect language

**3.5 Build Type-Specific Parsers and Validators**
- `settings.parser.ts`: Parse and validate settings JSON
- `agent.parser.ts`: Parse frontmatter + body, validate
- `hook.parser.ts`: Parse and validate hooks JSON
- `skill.parser.ts`: Parse frontmatter + body, validate

**3.6 Write Tests for Parsers (TDD RED)**
- Valid content passes, invalid content returns errors
- Use real examples from `/Users/hiro110/.claude/` as test fixtures

**3.7 Build Rate Limiter**
- `rate-limiter.ts`: In-memory rate limiter (IP-based)

**3.8 Write Tests for Rate Limiter**
- First request allowed, limit enforced, reset after window

**3.9 Build API Route `/api/generate`**
- POST handler with:
  - Rate limiting
  - Request validation
  - Anthropic API call with type-specific prompt
  - Response parsing and validation
  - Error handling

**3.10 Write Integration Tests for API Route**
- Mock Anthropic client, test valid requests, error cases, rate limiting

---

### Phase 4: Generators for Form Editing (Day 3-4)

**4.1 Build Type-Specific Generators**
- `settings.generator.ts`: Reconstruct settings.json from form data
- `agent.generator.ts`: Reconstruct agent .md from form data
- `hook.generator.ts`: Reconstruct hooks JSON from form data
- `skill.generator.ts`: Reconstruct skill .md from form data

**4.2 Write Tests for Generators (TDD RED)**
- Generator output matches expected format
- Roundtrip: generate then parse produces equivalent data
- Optional sections omitted when empty

---

### Phase 5: AI Generation UI (Day 4-5)

**5.1 Build Layout Components**
- `AppHeader.tsx`: App title and docs link
- `SplitPane.tsx`: Two-panel layout (left: input, right: preview)

**5.2 Build GenerationForm Component**
- Extension type dropdown
- Model selection dropdown
- Description textarea
- Generate button with loading state
- Error display

**5.3 Build useGeneration Hook**
- State machine: idle → generating → preview → editing → error
- `generate()`: Call API, update state
- `switchToEditing()`: Switch to form mode
- `updateContent()`: Update content
- `reset()`: Reset to idle

**5.4 Build PreviewPanel Component**
- Shows different content based on workflow state:
  - idle: Empty state with instructions
  - generating: Loading skeleton
  - preview: CodePreview + ExportButton + UsageGuide + "Edit Details" button
  - editing: FormEditor
  - error: Error message with retry button

**5.5 Build CodePreview Component**
- Lazy-loaded Monaco Editor (read-only)
- Copy to clipboard button
- Syntax highlighting (JSON/Markdown)

**5.6 Build ExportButton Component**
- Download button triggering file download

**5.7 Build UsageGuide Component**
- Step-by-step instructions based on file type:
  - Settings: Save to `~/.claude/settings.json`
  - Agent: Save to `~/.claude/agents/{name}.md`
  - Hook: Merge into `~/.claude/settings.json` hooks section
  - Skill: Create `~/.claude/skills/{name}/SKILL.md`

**5.8 Build Error Boundary**
- React error boundary with fallback UI

**5.9 Assemble Main Page**
- Compose single-page app with all components

**5.10 Build Root Layout**
- Metadata, global styles, toast provider

**5.11 Write Component Tests**
- Test all UI components with React Testing Library

---

### Phase 6: Form-Based Editing (Day 5-6)

**6.1 Build FormEditor Orchestrator**
- Renders correct form editor based on extension type
- "Back to Preview" and "Apply Changes" buttons

**6.2 Build SettingsFormEditor**
- Environment variables: key-value pairs (DynamicFieldArray)
- Permissions: allow/deny arrays (DynamicFieldArray)
- Attribution: commit and PR message textareas
- Hooks: collapsible sections for PreToolUse/PostToolUse/Stop

**6.3 Build AgentFormEditor**
- Name, description, tools (multi-select), model (radio), body (textarea)

**6.4 Build HookFormEditor**
- PreToolUse/PostToolUse/Stop sections with DynamicFieldArray

**6.5 Build SkillFormEditor**
- Name, description, body, optional config JSON

**6.6 Build DynamicFieldArray Component**
- Reusable add/remove field array component

**6.7 Build useFormEditor Hook**
- Parse content into structured data
- Apply changes to reconstruct content

**6.8 Write Form Editor Tests**
- Test form rendering, data flow, immutability

---

### Phase 7: Testing (Day 6-7)

**7.1 Integration Test: Full Generation Flow**
- Test complete flow with mocked Anthropic API
- Verify prompts, parsing, validation

**7.2 E2E Test: Generation Flow**
- Select type, model, write description, generate, verify preview

**7.3 E2E Test: Preview and Export**
- Copy to clipboard, download file

**7.4 E2E Test: Form Editing**
- Generate, switch to form mode, edit, apply, verify

**7.5 Run Coverage Check**
- Verify 80%+ coverage across all metrics

---

### Phase 8: Polish and Documentation (Day 7-8)

**8.1 Add Loading States and Transitions**
- Skeleton loading, spinning indicators, fade transitions, toast notifications

**8.2 Add Responsive Design**
- Mobile-friendly layout, vertical stacking, touch-friendly buttons

**8.3 Add Accessibility**
- ARIA labels, keyboard navigation, focus management, screen reader support

**8.4 Write README**
- Project description, setup guide, architecture overview, deployment guide

---

## API Endpoint Specification

### `POST /api/generate`

**Request Body:**
```json
{
  "type": "skill" | "agent" | "hook" | "settings",
  "model": "claude-opus-4-6" | "claude-sonnet-4-5-20250514" | "claude-haiku-4-5-20250514",
  "description": "string (10-2000 chars)"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "content": "string (generated file content)",
    "filename": "string (suggested filename)",
    "language": "json" | "markdown"
  }
}
```

**Error Responses:**
- 400: Invalid request body
- 429: Rate limit exceeded
- 502: Anthropic API failure
- 500: Server error

**Headers:**
- `X-RateLimit-Remaining`: Remaining requests in window
- `X-RateLimit-Reset`: Seconds until rate limit resets (429 only)

---

## Component Hierarchy

```
App (layout.tsx)
  |
  page.tsx (HomePage)
  |
  +-- AppHeader
  |
  +-- SplitPane
       |
       +-- [left] GenerationForm
       |     +-- Select (Extension Type)
       |     +-- Select (Model)
       |     +-- Textarea (Description)
       |     +-- Button (Generate)
       |     +-- Error Display
       |
       +-- [right] PreviewPanel
             |
             +-- [idle] Empty State
             |
             +-- [generating] Loading Skeleton
             |
             +-- [preview]
             |     +-- CodePreview (Monaco)
             |     +-- ExportButton (Download)
             |     +-- Button (Edit Details)
             |     +-- UsageGuide
             |
             +-- [editing]
             |     +-- FormEditor
             |           +-- SettingsFormEditor | AgentFormEditor | HookFormEditor | SkillFormEditor
             |           +-- DynamicFieldArray (used by form editors)
             |           +-- Button (Apply Changes)
             |           +-- Button (Cancel)
             |
             +-- [error]
                   +-- Error Message
                   +-- Button (Try Again)
```

---

## Testing Strategy

### Unit Tests (Vitest)
- Zod schemas: 100%
- Prompt builders: 100%
- Parsers: 100%
- Generators: 100%
- Rate limiter: 100%
- Utilities: 100%
- Components: 80%

### Integration Tests (Vitest)
- API route with mocked Anthropic
- Full generation pipeline

### E2E Tests (Playwright)
- Generation flow
- Preview and export
- Form editing

---

## Risks and Mitigations

### Risk 1: AI Output Format Variability
- **Mitigation**: Robust parsing with code fence stripping, lenient validators, show raw content with warning on validation failure

### Risk 2: API Key Exposure
- **Mitigation**: Server-only API route, `.env.local` gitignored, never return key in responses, security test verifies no client imports

### Risk 3: API Cost Overruns
- **Mitigation**: Rate limiting (10 req/min), max_tokens cap (4096), default to Sonnet model

### Risk 4: Monaco Editor Bundle Size
- **Mitigation**: Lazy load with `next/dynamic`, SSR disabled, skeleton during loading

### Risk 5: Prompt Engineering Quality
- **Mitigation**: Versioned prompts, real examples from `/Users/hiro110/.claude/`, iterative improvement

### Risk 6: Rate Limit State Loss on Restart
- **Mitigation**: Acceptable for single-instance; upgrade to Redis if needed

### Risk 7: Form-to-Content Roundtrip Data Loss
- **Mitigation**: Warning when switching to form mode, preserve original content

---

## Success Criteria

- [ ] Users can generate any of 4 config types from text description (< 10 seconds)
- [ ] AI-generated configs are valid (Zod validation)
- [ ] Generated configs downloadable with correct filenames
- [ ] Users can refine via structured form
- [ ] Usage instructions clear and actionable
- [ ] API key never exposed to client
- [ ] Rate limiting prevents abuse (10 req/min per IP)
- [ ] Response time < 10 seconds
- [ ] 80%+ test coverage
- [ ] All files < 800 lines, all functions < 50 lines
- [ ] No mutable operations
- [ ] Builds and deploys successfully

---

## Estimated Timeline

| Phase | Duration | Description |
|-------|----------|-------------|
| Phase 1 | Day 1 | Project scaffolding, tooling, environment |
| Phase 2 | Day 2 | Types, schemas, validation, utilities |
| Phase 3 | Day 2-3 | **Prompt engineering, API integration** |
| Phase 4 | Day 3-4 | Generators for form editing |
| Phase 5 | Day 4-5 | UI: generation form, preview, usage guide |
| Phase 6 | Day 5-6 | Form-based editing |
| Phase 7 | Day 6-7 | Integration tests, E2E tests, coverage |
| Phase 8 | Day 7-8 | Polish, responsive, a11y, README |

**Total: ~8 working days**

---

## Key Implementation Notes

1. **Prompt Engineering is Critical**: The quality of AI-generated configs depends entirely on prompt quality. Use real examples from `/Users/hiro110/.claude/` as few-shot examples.

2. **Security First**: API key must NEVER reach the client. All Anthropic API calls happen server-side via `/api/generate`.

3. **Hybrid Approach**: AI generates initial config, user can optionally refine via structured form. Best of both worlds.

4. **Single Source of Truth**: Zod schemas define both validation and TypeScript types via `z.infer<>`. This keeps types and validation in sync.

5. **Immutability Throughout**: All state changes use immutable patterns. No mutations anywhere.

6. **Progressive Enhancement**: Works without JavaScript for basic download, but full experience requires JS for Monaco preview.

7. **Cost Awareness**: Default to Sonnet (cheaper), cap tokens at 4096, rate limit aggressively.

8. **Real Examples Matter**: Use actual files from `/Users/hiro110/.claude/` for prompts, tests, and validation.
