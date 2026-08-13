# Prompt: Implement the Content-Marketing Upgrade in Postiz

Copy everything below this line into a CLI Claude Code session opened in the root of this repo (`postiz-app`).

---

You are a senior full-stack engineer joining the Postiz codebase (a production social-media scheduling platform used by real customers). Your job is to add a content-marketing/agency workflow layer on top of the existing scheduler, **without regressing anything that currently works**. Read this entire brief before writing any code.

## 0. Ground rules (non-negotiable)

- Read `CLAUDE.md` at the repo root first and follow it exactly: monorepo via pnpm only, never another package manager; DTO → Controller → Service → Repository layering (Manager layer only when coordinating multiple services/providers); business/domain logic lives in `libraries/nestjs-libraries`, `apps/backend` controllers stay thin; never write raw SQL, always Prisma; never hardcode provider-specific logic (`if (facebook)`) into generic files — extend the `SocialProvider` interface and implement per-provider instead; linting only runs from the repo root.
- **Postiz is in production with real users.** Every schema change must be additive and backward-compatible: new fields on existing models must be optional/nullable with no required default, so existing rows are untouched. Do not change the meaning or shape of any existing field.
- **Temporal workflow files that already exist in `origin/main` must never be edited in place.** The publish workflow lives at `apps/orchestrator/src/workflows/post-workflows/post.workflow.v1.0.5.ts` (current head, exported as `postWorkflowV105`, barrel-exported from `apps/orchestrator/src/workflows/index.ts`). If new behavior requires a workflow or activity change, create a new versioned file (`post.workflow.v1.0.6.ts` exporting e.g. `postWorkflowV106`), export it from the barrel, and repoint the call site(s) (`libraries/nestjs-libraries/.../posts/posts.service.ts` `startWorkflow`, and the `signalWithStart` call in `apps/orchestrator/src/activities/post.activity.ts`). Activity method parameters are equally frozen — a new parameter means a new activity method. **Prefer designs that avoid touching the workflow at all** (see Phase 3 below — approval/campaign gating should be enforced entirely in `apps/backend` before a post is ever handed to the workflow).
- Before adding any new model, table, or component, grep for an existing one that already does most of the job and extend it instead of duplicating. Concretely, in this codebase:
  - Draft/queue/published lifecycle already exists: `Post.state` enum = `DRAFT | QUEUE | PUBLISHED | ERROR`. Reuse it; do not invent a parallel status field.
  - "Platform-specific content variants" are already modeled: one `Post` row per `Integration`, all sharing a `group` (uuid) string, linked via `parentPostId`/`childrenPost`, each with its own `content` and a discriminated `settings` JSON validated per-provider (`libraries/nestjs-libraries/src/dtos/posts/providers-settings/*.dto.ts`, aggregated in `all.providers.settings.ts` via a `__type` discriminator). Build "variants" UX on top of this, not a new table.
  - "Media selection" already exists: `MediaDto` (`libraries/nestjs-libraries/src/dtos/media/media.dto.ts`) is already embedded in post content (`PostContent.image: MediaDto[]`), and `apps/frontend/src/components/media/media.component.tsx` is already used as an embeddable picker inside the post editor, not just a standalone page. Reuse both.
  - Team roles for approval already exist: `UserOrganization.role` enum `SUPERADMIN | ADMIN | USER`, enforced today via a CASL-based system (`apps/backend/src/services/auth/permissions/permissions.service.ts`, `@CheckPolicies([action, section])` decorator, `PoliciesGuard`). Extend this with a new `Sections` entry rather than writing a bespoke ACL.
  - Analytics is already generic per-provider: `AnalyticsController` (`apps/backend/src/api/routes/analytics.controller.ts`) calls `IntegrationService.checkAnalytics` / `PostsService.checkPostAnalytics`, which call optional `analytics()`/`postAnalytics()` methods on `SocialProvider`, returning `AnalyticsData[]` (`{ label, data: [{ total, date }], percentageChange }`). A "basic analytics report" should roll these up by brand/campaign, not build a new pipeline. Note there are two separate analytics UIs in the frontend — build on `apps/frontend/src/components/platform-analytics/*` (the real per-integration analytics), not `components/analytics/analytics.component.tsx` (a distinct GitHub-stars-style widget).
  - The closest existing "approval" precedent is `Post.approvedSubmitForOrder` (`APPROVED_SUBMIT_FOR_ORDER` enum: `NO|WAITING_CONFIRMATION|YES`) plus the `Orders` model — but that's a buyer/seller marketplace confirmation flow between two separate organizations, not an internal team approval. Don't repurpose it directly; model a new field using the same tri-state-enum + `Comments`-thread shape instead (`Comments` model already exists, tied to `Post`+`User`+`Organization`).
  - A candidate for "content pillars" is the existing `Tags`/`TagsPosts` model — deliberately **not** reused in this plan (see Phase 1 rationale below) because pillars are a distinct strategic-planning concept from ad-hoc post tags, and conflating them would change existing Tags UX for current users. Build a separate, new, small model instead.

## 1. Feature list to deliver

Brand management · Campaign planner · Content idea bank · Content pillars · Draft creation · Platform-specific content variants · Approval workflow · Media selection · Schedule approved post · Publish post · Publishing status · Basic analytics report.

## 2. Delivery is split into 3 phases — build, verify, and (if working with a human reviewer) checkpoint after each

### Phase 1 — Brand management, Content pillars, Content idea bank, Draft creation
Purely additive. Zero behavior change to any existing Post/Tags/calendar/media/analytics flow.

**Schema** (`libraries/nestjs-libraries/src/database/prisma/schema.prisma`) — add:

```prisma
model Brand {
  id             String   @id @default(uuid())
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  name           String
  description    String?
  website        String?
  logoId         String?
  logo           Media?   @relation(fields: [logoId], references: [id])
  guidelines     String?  // JSON string: voice/tone/colors — mirrors Integration.additionalSettings convention
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  deletedAt      DateTime?
  pillars        ContentPillar[]
  ideas          ContentIdea[]
  posts          Post[]

  @@index([organizationId])
  @@index([deletedAt])
}

model ContentPillar {
  id             String   @id @default(uuid())
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  brandId        String?
  brand          Brand?   @relation(fields: [brandId], references: [id])
  name           String
  color          String
  description    String?
  createdAt      DateTime @default(now())
  deletedAt      DateTime?
  ideas          ContentIdea[]

  @@index([organizationId])
  @@index([brandId])
  @@index([deletedAt])
}

enum ContentIdeaStatus {
  IDEA
  IN_PROGRESS
  CONVERTED
  ARCHIVED
}

model ContentIdea {
  id             String   @id @default(uuid())
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  brandId        String?
  brand          Brand?   @relation(fields: [brandId], references: [id])
  pillarId       String?
  pillar         ContentPillar? @relation(fields: [pillarId], references: [id])
  title          String
  description    String?
  status         ContentIdeaStatus @default(IDEA)
  createdBy      String
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  deletedAt      DateTime?
  drafts         Post[]

  @@index([organizationId])
  @@index([brandId])
  @@index([pillarId])
  @@index([status])
  @@index([deletedAt])
}
```

On the existing `Post` model, add ONLY these two nullable fields + relations (do not touch anything else in the model):
```prisma
  brandId String?
  brand   Brand?  @relation(fields: [brandId], references: [id])
  ideaId  String?
  idea    ContentIdea? @relation(fields: [ideaId], references: [id])
```
Also add `posts Post[]`-style back-relations and a `brands Brand[]` / etc. reverse relation array on `Organization` where Prisma requires it. Run the migration (`prisma migrate dev` in the appropriate package) and confirm it applies cleanly with no data loss against the existing dev database.

**Backend** — for each of `brands`, `content-pillars`, `content-ideas`, create a full vertical slice mirroring the existing Posts/Media slice:
- DTOs: `libraries/nestjs-libraries/src/dtos/<feature>/create.<feature>.dto.ts` + `update.<feature>.dto.ts`, using `class-validator` decorators in the same style as `libraries/nestjs-libraries/src/dtos/posts/create.post.dto.ts`.
- Repository: `libraries/nestjs-libraries/src/database/prisma/<feature>/<feature>.repository.ts` — thin Prisma CRUD scoped by `organizationId`, soft delete via `deletedAt` (never hard delete), modeled on the Tags CRUD methods in `libraries/nestjs-libraries/src/database/prisma/posts/posts.repository.ts` (search for `createTag`/`editTag`/`deleteTag`).
- Service: `libraries/nestjs-libraries/src/database/prisma/<feature>/<feature>.service.ts` — calls the repository; no Manager layer needed (Posts itself has no Manager — only cross-provider orchestration like `IntegrationManager` uses one).
- Controller: `apps/backend/src/api/routes/<feature>.controller.ts` — thin CRUD under `/brands`, `/content-pillars`, `/content-ideas`, using the same org-scoping auth guard/decorator as `apps/backend/src/api/routes/media.controller.ts`. Register each new controller/service in the existing NestJS module wiring alongside the Posts/Media registrations — find that module file first (search for where `PostsController`/`MediaController` are currently declared) and match its pattern exactly.
- "Convert idea to draft": add a controller action that calls the **existing** `PostsService.createPost` path with `state: DRAFT`, passing through new optional `brandId`/`ideaId` fields you add to `CreatePostDto` (`libraries/nestjs-libraries/src/dtos/posts/create.post.dto.ts`) — additive, optional fields only, no new posting code path — then updates the idea's status to `CONVERTED` via the content-ideas repository.
- No new CASL `Sections` needed in Phase 1 — any org member can manage brands/pillars/ideas, same permission level as Tags/Media today.

**Frontend** — new pages under `apps/frontend/src/app/(app)/(site)/`, each following the trivial existing page pattern (see `.../launches/page.tsx` or `.../media/page.tsx`: `export const dynamic = 'force-dynamic'`, a `metadata` export, and the page renders one top-level `<XComponent />`):
- `brands/page.tsx` + `apps/frontend/src/components/brands/brands.component.tsx` (+ a `helpers/` folder for hooks): list/create/edit brand — name, website, description, logo picked via the **existing** media picker component, guidelines textarea. Follow `apps/frontend/src/components/settings/teams.component.tsx`'s pattern of `react-hook-form` + `classValidatorResolver(CreateBrandDto)` wired directly to the backend DTO class.
- `content-pillars/page.tsx` + `components/content-pillars/content-pillars.component.tsx`: simple named+colored list CRUD, modeled directly on the existing Tags settings UI (`apps/frontend/src/components/launches/tags.component.tsx`) since the shape is identical.
- `idea-bank/page.tsx` + `components/idea-bank/idea-bank.component.tsx`: list/filter ideas by brand/pillar/status, create idea, "Convert to draft" button that opens the existing post editor (`launches`) pre-filled with `brandId`/`ideaId`.
- Data hooks: one hook per `useSWR` call (per CLAUDE.md's `react-hooks/rules-of-hooks` requirement — never wrap multiple `useSWR` calls in one custom hook, never suppress the lint rule), using `useFetch` from `@gitroom/helpers/utils/custom.fetch`. Model exactly on `apps/frontend/src/components/launches/helpers/use.integration.list.tsx`.
- Use existing form primitives from `@gitroom/react/form/*` (Button, Input, Select, Checkbox, Textarea, ColorPicker, MultiSelect) — never build new primitives, never use `apps/frontend/src/components/ui` for real form controls (that folder is nearly empty; real primitives live in `libraries/react-shared-libraries/src/form/*`).
- Add three new nav entries into the existing sidebar/menu component (locate it — likely under `apps/frontend/src/components/layout/` or `apps/frontend/src/components/new-layout/`) using the exact same list-item pattern as the current Media/Analytics/Plugs entries. Do not restructure the menu, change its styling, or reorder existing items.
- Do not touch `launches/calendar`, `media`, or `analytics` pages/components beyond accepting the two optional query params needed for the "convert to draft" pre-fill.

### Phase 2 — Platform-specific content variants (UX), Media selection (wiring), Approval workflow
- **Variants**: build a per-platform tab/panel in the existing post editor on top of the existing group/`parentPostId` multi-integration Post rows and per-provider settings DTOs — no new data model.
- **Media selection**: wire the existing `MediaDto` + media picker into Brand logo (done in Phase 1), Content Idea reference assets, and Campaign asset libraries (Phase 3) — reuse only.
- **Approval workflow**: add a nullable `approvalStatus` enum to `Post` — `NOT_SUBMITTED | PENDING | APPROVED | REJECTED`, default `NOT_SUBMITTED` (so every existing post is unaffected). Reuse the existing `Comments` model for reviewer discussion threads. Gate Approve/Reject actions behind `ADMIN`/`SUPERADMIN` via a new `Sections.APPROVALS` CASL entry (mirror how `Sections.ADMIN` is gated in `permissions.service.ts`). Add a guard in `PostsService.changePostStatus`/`createPost` that blocks a `DRAFT → QUEUE` transition unless `approvalStatus === APPROVED`, but **only for posts belonging to a brand/campaign that has approvals explicitly enabled** — a plain post with no brand/campaign context must behave exactly as it does today, with zero added friction for existing users.

### Phase 3 — Campaign planner, Schedule/Publish approved post, Publishing status, Basic analytics report
- **Campaign**: new org+brand-scoped model (name, goal, date range, status), nullable `campaignId` added to `Post` and `ContentIdea`.
- **Schedule/Publish approved post + Publishing status**: enforce the approval/campaign gate entirely inside `apps/backend`'s `PostsService`, before `startWorkflow` is ever called — **do not modify any Temporal workflow file for this.** "Publishing status" is a read-only view aggregating the existing `Post.state`/`error` fields, grouped by brand/campaign — a new lightweight query, not a new pipeline.
- **Basic analytics report**: a new aggregation service that groups the existing `AnalyticsData` (from `analytics()`/`postAnalytics()`, already fetched per-integration) by `brandId`/`campaignId`/pillar, rendered by extending the existing `platform-analytics` rendering components — not a new analytics pipeline.

## 3. Explicit "do not touch" list for Phase 1
Temporal workflow files, `Tags`/`TagsPosts`, any existing required field on `Post`, the existing analytics pipeline, existing CASL `Sections`, any `*.provider.ts` file.

## 4. Verification checklist (run before considering any phase done)
1. Typecheck/build the affected apps (backend, frontend) from the repo root with pnpm.
2. Run the Prisma migration against a dev database and confirm it applies cleanly with no errors and no data loss on existing tables.
3. Manually exercise the new flow end to end: create a Brand (with a logo via the existing media picker) → create a Content Pillar → create a Content Idea under that brand/pillar → "Convert to draft" → confirm it lands in the existing post editor as a normal `DRAFT`-state post that still saves and schedules exactly as before.
4. Regression-check the existing Calendar/Launches page, Media page, and Analytics page — they must look and behave identically to before your changes, since Phase 1 must not alter them beyond the two optional pre-fill query params.
5. Self-review the new files against `CLAUDE.md` and the patterns cited above — new code must look like it was written by the same team that wrote the existing Posts/Media/Tags/Teams code, not like a bolted-on new framework.
6. Do not commit anything without being asked to; leave any pre-existing uncommitted changes in the working tree untouched.

## 5. Definition of done for a phase
- All new backend routes respond correctly and are scoped to the caller's organization.
- All new frontend pages match the existing visual design system (colors from `apps/frontend/src/app/colors.scss`, Tailwind config, existing spacing/typography) with zero new design language, and are reachable from the sidebar.
- No existing test, page, or API route regresses.
- The feature is genuinely usable end-to-end, not just scaffolded.
