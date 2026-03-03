# Scribe - App Planning Tool for Vibe Coders

## Context
Building a greenfield Next.js web app called "Scribe" — a planning and tracking tool for indie app builders and vibe coders. Users can document their PRD, define their tech stack, build a knowledge base, and track features across releases. An AI chat panel (Claude) with full app context runs alongside. The app will be hosted on a subdomain; the auth page acts as the landing page.

---

## Tech Stack
- **Framework**: Next.js 14+ (App Router, TypeScript)
- **Styling**: Tailwind CSS — rounded-xl/2xl borders, soft shadows
- **Fonts**: Space Grotesk Medium (headings, `font-heading`), Work Sans Regular (body, `font-body`)
- **Auth**: Clerk (`@clerk/nextjs`)
- **DB/Backend**: Convex.dev (`convex`, `convex/react-clerk`)
- **AI**: Anthropic Claude via Server Actions (`@anthropic-ai/sdk`) — model: `claude-opus-4-6`
- **Web Scraping**: Firecrawl (`@mendable/firecrawl-js`)
- **Markdown Editor**: `@uiw/react-md-editor` (dynamic import, SSR disabled)
- **Drag & Drop**: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- **Icons**: `lucide-react`
- **Utilities**: `clsx`, `tailwind-merge`

---

## Build Phases (track across sessions)

### Phase 1 — Project Initialization
- `npx create-next-app@latest scribe --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`
- Install all packages listed above
- Configure `tailwind.config.ts`: add `fontFamily` (`heading`, `body`), primary color (`indigo-500` base), rounded tokens
- Set up fonts in `src/lib/fonts.ts` using `next/font/google` (Space Grotesk weight 500, Work Sans weight 400)
- Root `layout.tsx`: wrap with `<ClerkProvider>` → `<ConvexClientProvider>` → apply font CSS variables
- `middleware.ts`: Clerk auth middleware, protect all routes except `/sign-in`, `/sign-up`
- `.env.local` with all keys (Clerk, Convex, Anthropic, Firecrawl)

### Phase 2 — Auth & Onboarding
**Files:**
- `src/app/(auth)/sign-in/[[...sign-in]]/page.tsx` — Clerk `<SignIn />` centered with Scribe logo/title
- `src/app/(auth)/sign-up/[[...sign-up]]/page.tsx` — Clerk `<SignUp />`
- `src/app/(onboarding)/welcome/page.tsx` — Check for existing apps via Convex query; if apps exist redirect to first app; else show 2 options
- `src/app/(onboarding)/new-app/page.tsx` — 3-step wizard (local state, committed to Convex on finish)

**Wizard Steps:**
1. App name (text input)
2. App type (web / mobile / desktop — card selection)
3. Tech stack (6 categories, each with text input + dropdown + removable tags, skippable)

**Stack options:**
- Builder: Lovable, Bolt, Replit, Cursor, Claude Code
- Frontend: React, Next.js, Vite, TypeScript, Tailwind
- Backend: Convex, Supabase, Firebase
- Database: Convex, Supabase, Firebase
- Authentication: Supabase, Convex, Clerk, Better Auth, WorkOS
- APIs: OpenAI, Claude, Google Gemini

**Key component:** `src/components/onboarding/StackCategoryInput.tsx` — input with filtered dropdown + tag chips

On wizard completion: `useMutation(api.apps.create)` → creates app + stack + empty PRD records → redirect to `/app/[appId]/prd`

### Phase 3 — Convex Schema & Data Layer
**File: `convex/schema.ts`** — define first, all other Convex files depend on generated types:

```
apps: userId, name, type (web|mobile|desktop), createdAt — index: by_user
stacks: appId, builder[], frontend[], backend[], database[], authentication[], apis[] — index: by_app
prds: appId, content (markdown string), updatedAt — index: by_app
knowledge: appId, title, content, sourceUrl?, createdAt, updatedAt — index: by_app
releases: appId, name, order — index: by_app
features: appId, releaseId?, name, description, status (backlog|todo|in_progress|testing|done), order — indexes: by_app, by_release
```

**Convex files:** `apps.ts`, `stacks.ts`, `prds.ts`, `knowledge.ts`, `releases.ts`, `features.ts`
- Every mutation calls `requireOwnership(ctx, appId)` to verify `auth.getUserIdentity().subject === app.userId`
- `convex/auth.config.ts` — Clerk JWT config

**Bridge:** `src/components/providers/ConvexClientProvider.tsx` — `ConvexProviderWithClerk` wrapping `ConvexReactClient`

### Phase 4 — Main App Shell
**Files:**
- `src/app/app/[appId]/layout.tsx` — server component, renders `<AppIdProvider>` + `<AppShellClient>`
- `src/components/providers/AppIdContext.tsx` — React context for `appId`, `useAppId()` hook
- `src/components/layout/AppShellClient.tsx` — `"use client"`, manages `panelOpen` state, renders top nav + AI panel + main content
- `src/components/layout/TopNav.tsx` — fixed header, AI toggle (left), centered tab nav (PRD/Stack/Knowledge/Features), AppSwitcher + `<UserButton>` (right)
- `src/components/layout/AppSwitcher.tsx` — dropdown listing user's apps + "Create new app" action
- `src/components/layout/AIChatPanel.tsx` — collapsible left panel (w-80), full height (shell: built now, AI wired in Phase 9)

**Tab nav:** `Link` components with active state styling (`bg-primary text-white` when pathname matches)

### Phase 5 — PRD Page
**Files:**
- `src/app/app/[appId]/prd/page.tsx`
- `src/components/prd/PRDEditor.tsx` — loads PRD via `useQuery(api.prds.getByApp)`, manages local content state
- `src/components/prd/SaveStatus.tsx` — "Saving..." / "Last saved at HH:MM"
- `src/components/ui/MarkdownEditor.tsx` — `dynamic(() => import("@uiw/react-md-editor"), { ssr: false })`

**Auto-save:** `useRef` debounce timer (1.5s), triggers `useMutation(api.prds.upsert)`, sets saveStatus to `"saving"` then `"saved"`

**Download:** `Blob` → `URL.createObjectURL` → `<a download="prd.md">` click

### Phase 6 — Stack Page
**Files:**
- `src/app/app/[appId]/stack/page.tsx`
- `src/components/stack/StackDisplay.tsx` — tag groups per category (read-only)
- `src/components/stack/StackEditor.tsx` — edit mode with `StackCategoryInput` per category
- `src/actions/claude.ts` — server action `extractStackFromPRD(prdContent)`: calls Claude, returns JSON with 6 category arrays

**"Extract from PRD" flow:** button → loading state → `extractStackFromPRD(prd.content)` → `useMutation(api.stacks.update)` → re-renders stack display

### Phase 7 — Knowledge Page
**Files:**
- `src/app/app/[appId]/knowledge/page.tsx` — grid + quick create section
- `src/app/app/[appId]/knowledge/[docId]/page.tsx` — document editor with back button
- `src/components/knowledge/KnowledgeGrid.tsx` — `grid-cols-3` of cards
- `src/components/knowledge/KnowledgeCard.tsx` — title, snippet, source URL, edit/delete actions
- `src/components/knowledge/AddKnowledgeModal.tsx` — URL input or "create from scratch" options
- `src/components/knowledge/QuickCreateSection.tsx` — 3 buttons above grid
- `src/components/knowledge/DocumentEditor.tsx` — reusable markdown editor page component
- `src/actions/firecrawl.ts` — `scrapeUrl(url)`: Firecrawl API → `{ title, content }`
- `src/actions/claude.ts` — `generateKnowledgeDoc(type, prdContent)`: generates pricing/market/persona markdown

**Quick create types:** `"pricing"` → "Pricing Strategy", `"market_validation"` → "Market Validation", `"customer_persona"` → "Customer Persona"

**Add via URL flow:** input URL → `scrapeUrl()` server action → `useMutation(api.knowledge.create)` with scraped content

**Create from scratch:** navigate to `/app/[appId]/knowledge/new` with blank editor

### Phase 8 — Features Page
**Files:**
- `src/app/app/[appId]/features/page.tsx` — toggle controller (Release View / Progress View)
- `src/components/features/ReleaseView.tsx` — vertical list of `ReleaseColumn` components
- `src/components/features/KanbanView.tsx` — horizontal 5-column kanban
- `src/components/features/ReleaseColumn.tsx` — single release section with `SortableContext`
- `src/components/features/KanbanColumn.tsx` — single status column, droppable
- `src/components/features/FeatureCard.tsx` — `useSortable` from dnd-kit, drag handle
- `src/components/features/CreateFeatureModal.tsx` — "Create from scratch" (name + markdown editor) or "Feature Ideas"
- `src/components/features/FeatureIdeasPanel.tsx` — shows 5 AI-generated ideas as selectable cards
- `src/actions/claude.ts` — `generateFeatureIdeas(prdContent, existingFeatures)`: returns `[{ name, description }]` × 5
- `src/actions/claude.ts` — `extractFeaturesFromPRD(prdContent)`: returns features array for initial population

**Kanban columns:** Backlog, To Do, In Progress, Testing, Done → map to status values: `backlog`, `todo`, `in_progress`, `testing`, `done`

**Drag & drop:** `DndContext` + `SortableContext` + `useSortable` per card. On `DragEnd`, call `useMutation(api.features.reorder)` with new status/releaseId/order.

**"Extract from PRD":** shown when no features exist. Calls `extractFeaturesFromPRD` → bulk inserts features.

**"+" add button:** bottom of each kanban column and release section. Opens `CreateFeatureModal`.

### Phase 9 — AI Chat Panel (wire up)
**File:** `src/components/layout/AIChatPanel.tsx` — full implementation

**Context assembly:** load app, PRD, stack, knowledge, features via `useQuery`. Build system prompt string with all context.

**Streaming:** `streamChatResponse(messages, context)` server action using `client.messages.create({ stream: true })`. Returns `ReadableStream<string>`. Client reads chunks and appends to last assistant message.

**UI:** message list (user = right-aligned primary bg, assistant = white card), input + send button, Enter to send.

### Phase 10 — Polish & QA
- Loading skeleton UI for all `useQuery` loading states
- Empty states with CTA prompts for Knowledge grid, Features page, PRD
- Error boundaries per page
- Audit all Convex mutations for `requireOwnership` call
- `next.config.ts`: add `@uiw/react-md-editor` to `transpilePackages` if needed
- Check Clerk redirect URLs in `.env.local` (`AFTER_SIGN_IN_URL=/welcome`, `AFTER_SIGN_UP_URL=/welcome`)

---

## Critical File Order
1. `convex/schema.ts` — defines all types (must be first)
2. `src/components/providers/ConvexClientProvider.tsx` — auth bridge
3. `middleware.ts` — route protection
4. `convex/apps.ts`, `stacks.ts`, `prds.ts`, `knowledge.ts`, `releases.ts`, `features.ts` — data layer
5. `src/components/providers/AppIdContext.tsx` — context hook used everywhere
6. `src/app/app/[appId]/layout.tsx` + `AppShellClient.tsx` — shell used by all 4 tab pages

---

## Key Patterns
- **Claude calls**: Always Server Actions in `src/actions/claude.ts` — API key server-only, supports streaming
- **Ownership check**: Every Convex mutation calls `requireOwnership(ctx, appId)` — verify `identity.subject === app.userId`
- **Auto-save debounce**: `useRef<NodeJS.Timeout>` cleared and reset on every keystroke, fires after 1.5s
- **dnd-kit**: `DndContext` wraps all columns, `SortableContext` per column, `useSortable` per card. `PointerSensor` with `activationConstraint: { distance: 8 }` prevents accidental drags
- **Markdown editor**: Always `dynamic(() => import(...), { ssr: false })` — uses browser APIs
- **Wizard**: Local state only until completion, then single Convex mutation creates app + stack + empty PRD atomically

---

## Verification Steps
1. Run `npx convex dev` — verify schema pushes and `_generated/` types are generated
2. Sign up → confirm redirect to `/welcome` → create new app → confirm redirect to `/app/[id]/prd`
3. Type in PRD editor → confirm "Saving..." then "Last saved" status appears with correct timing
4. Stack page: write PRD text mentioning "Next.js" and "Supabase" → click "Extract from PRD" → confirm correct suggestions appear
5. Knowledge: add URL → confirm Firecrawl scrapes and card appears in grid → click card → editor opens with scraped content
6. Knowledge: click "Pricing Strategy" quick create → confirm markdown doc generated and appears in grid
7. Features: create a release, add 2 features, drag one to another release → confirm DB updated
8. Features: switch to Progress view → drag card to "Done" column → confirm status updates
9. AI chat: open panel, type a question about the app → confirm streaming response references PRD/stack context
10. App switcher: create second app → confirm dropdown shows both apps and switching navigates correctly
