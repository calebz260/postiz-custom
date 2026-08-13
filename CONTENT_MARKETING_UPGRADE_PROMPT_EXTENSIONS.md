# Prompt: Extend the Content-Marketing Layer — Approval Notifications, Campaign Calendar, Pillar Analytics, Per-Brand Reviewers

Copy everything below this line into a CLI Claude Code session opened in the root of this repo (`postiz-app`).

---

You are a senior full-stack engineer continuing work on Postiz (production social-media scheduling platform). All 12 originally-requested content-marketing features are already live and verified: Brand management, Campaign planner, Content idea bank, Content pillars, Draft creation, Platform-specific content variants, Approval workflow, Media selection, Schedule approved post, Publish post, Publishing status, Basic analytics report. **This prompt adds four specific, scoped extensions on top of that foundation — nothing else.** Do not add features beyond the four listed below, and do not refactor working code you encounter along the way unless it's required to implement one of these four.

## 0. Verify the foundation first

Before changing anything, confirm these are intact (read the code, don't assume):
- `libraries/nestjs-libraries/src/database/prisma/schema.prisma`: `Brand` (with `approvalsEnabled: Boolean`), `Campaign`, `ContentPillar`, `ContentIdea` models; `Post.brandId` / `Post.campaignId` / `Post.ideaId` / `Post.approvalStatus`.
- `apps/backend/src/services/auth/permissions/permission.exception.class.ts`: `Sections.APPROVALS` already exists in the `Sections` enum.
- `apps/backend/src/api/routes/posts.controller.ts`: `GET /posts/approvals/pending`, `PUT /posts/:id/approval`.
- `libraries/nestjs-libraries/src/database/prisma/posts/posts.service.ts`: `assertSchedulable(brandId, approvalStatus)` — the per-platform-variant approval gate, only active when `brand.approvalsEnabled`.
- `apps/frontend/src/components/new-launch/select.current.tsx`: `PlatformVariantsBanner` — the per-platform content-variant UX.
- `apps/frontend/src/components/platform-analytics/brand.analytics.report.tsx`: accepts `brandId?`/`campaignId?` props, queries `analytics-report-${brandId}-${campaignId}-${date}`.

If any of this is missing, stop and report it — do not build extensions on a broken foundation.

## 1. Ground rules (unchanged, still non-negotiable)

- Follow `CLAUDE.md`: pnpm only; DTO → Controller → Service → Repository; domain logic in `libraries/nestjs-libraries`; never raw SQL, always Prisma; never hardcode provider-specific logic into generic files.
- Postiz is live in production. Every schema change must be additive/nullable — no required fields, no altering existing field meaning.
- This project uses `pnpm run prisma-db-push` (schema push, no migration-history files) — not `prisma migrate dev`. Run `pnpm run prisma-generate` then `pnpm run prisma-db-push` after any schema edit.
- **Never edit the existing Temporal workflow files** (`apps/orchestrator/src/workflows/post-workflows/post.workflow.v1.0.5.ts`, `apps/orchestrator/src/activities/post.activity.ts`) in place. None of the four extensions below require a workflow change — if you think one does, you're overcomplicating it; stop and reconsider.
- Reuse existing infrastructure — each extension below names the exact existing service/component to build on. Do not introduce a new notification system, a new calendar component, a new analytics pipeline, or a new permissions system; extend the ones that exist.
- Every existing flow (plain posts with no brand, brands with `approvalsEnabled: false`, existing calendar/analytics behavior) must continue to work identically. Additive only.

## 2. The four extensions

### 2.1 Approval notifications
Use the existing `NotificationService.inAppNotification(orgId, subject, message, sendEmail, digest, type)` (`libraries/nestjs-libraries/src/database/prisma/notifications/notification.service.ts`) — no new notification model, no new email pipeline, no Temporal workflow changes (it already signals the existing `digestEmailWorkflow` internally when `digest: true`).

- When a post transitions into a state requiring approval (i.e. `assertSchedulable` blocks it, or a draft under an `approvalsEnabled` brand is explicitly submitted for review), call `inAppNotification` to notify the org's admins/reviewers that a post is pending. Find the right trigger point in `PostsService` — likely alongside where `assertSchedulable` throws, or wherever the DRAFT→submitted-for-review transition happens — and don't fire on every single save, only on a genuine state change into "pending."
- When a reviewer approves or rejects a post (in the existing approval endpoint flow, `PostsController.reviewApproval` / `PostsService.reviewApproval`), notify the post's creator with the outcome (and the reviewer's comment, if provided).
- Keep the notification text generic and reusable (subject/message strings), matching the tone of existing notification calls elsewhere in the codebase (grep for other `inAppNotification(` call sites for the house style before writing new ones).
- Do not add a per-user notification-preferences UI unless one already exists for other notification types — match whatever the existing pattern is (likely a blanket org-level notification, since that's what the current model supports).

### 2.2 Campaign content calendar view
Build on the existing `GetPostsDto` (`libraries/nestjs-libraries/src/dtos/posts/get.posts.dto.ts`, currently `startDate`/`endDate`/`customer`) and the existing calendar component (`apps/frontend/src/components/launches/calendar.tsx`).

- Add an optional `campaignId?: string` field to `GetPostsDto` (and `GetPostsListDto` if the calendar's data source is actually the `/list` endpoint rather than `/` — check which one `calendar.tsx` actually calls before deciding where to add the filter, don't guess). Thread it through to the repository's post-fetch query as an additive `WHERE` clause (only applied when provided — the classic no-filter query must return identical results to today).
- On the Campaign detail page (`apps/frontend/src/app/(app)/(site)/campaigns/...` / `apps/frontend/src/components/campaigns/campaigns.component.tsx`), add a calendar view that renders the **existing** `calendar.tsx` component scoped to that campaign's posts, rather than building a second calendar implementation. If `calendar.tsx` isn't structured to accept a pre-filtered post list as a prop today, make the minimal change needed to let it accept one (e.g. an optional `campaignId` prop it forwards into its own data-fetching hook) — don't restructure the component's rendering logic, only its data source.
- The default (non-campaign) calendar view at `/launches` must render exactly as it does today.

### 2.3 Content pillar analytics breakdown
Extend the existing `brand.analytics.report.tsx` and its backend endpoint (find the analytics-report endpoint under `apps/backend/src/api/routes/analytics.controller.ts` or wherever `brandId`/`campaignId` query params are currently handled — grep for `analytics-report` and `brandId` together) to also accept an optional `pillarId` grouping/filter, following the exact same pattern already used for `brandId`/`campaignId`:
- Backend: add `pillarId?: string` to the relevant analytics query DTO, and extend the aggregation query to group by `ContentPillar` (via `Post.ideaId → ContentIdea.pillarId`, or directly if pillar is ever attached to a post more directly — check how pillar linkage actually flows through to a published `Post` before implementing, since a pillar today lives on `ContentIdea`, not `Post`, directly).
- Frontend: add an optional `pillarId?` prop to `brand.analytics.report.tsx` (mirroring `brandId?`/`campaignId?`), and a pillar filter/selector in whichever page renders that report (likely the Content Pillars page, so a user can see "how is this pillar performing" without needing to go through a brand or campaign first).
- The existing brand-only and campaign-only report views must render identically when no `pillarId` is supplied.

### 2.4 Per-brand reviewer assignment
Currently, approval is gated purely by role: any `ADMIN`/`SUPERADMIN` in the org can approve any brand's posts (via `Sections.APPROVALS`). Add the ability for a brand to designate specific reviewers, while preserving `ADMIN`/`SUPERADMIN` as a superset that can still always approve (so nothing existing breaks and there's always a fallback approver).

- Schema: add a new join model, e.g. `BrandReviewer` (`brandId`, `userId`, `createdAt`) — additive, new table only, nothing on `Brand`/`User` changes shape.
- Backend: extend the brands DTO/controller (`create.brand.dto.ts` / `update.brand.dto.ts`, `brands.controller.ts`) with reviewer-management endpoints (add/remove a reviewer by user id, scoped to org members only — validate the target user belongs to the same organization before allowing assignment). In `PostsService`'s approval-check path, if a brand has one or more `BrandReviewer` rows, restrict who can call the approve/reject endpoint for that brand's posts to `{ ADMIN, SUPERADMIN } ∪ { assigned reviewers }`; if a brand has zero assigned reviewers (the default/current state), behavior is unchanged — any `ADMIN`/`SUPERADMIN` can approve, exactly as today.
- Frontend: add a simple reviewer-picker (multi-select of org members) to the Brand edit UI (`apps/frontend/src/components/brands/brands.component.tsx`), using the existing org-members list source (check how `teams.component.tsx` fetches org members and reuse that hook rather than adding a new one).

## 3. Verification

1. Typecheck/build `apps/backend` and `apps/frontend` from the repo root with pnpm. Run `pnpm run prisma-db-push`.
2. Approval notifications: submit a post under an `approvalsEnabled` brand for review, confirm the admin/reviewer notification appears (`GET` notifications endpoint or the notifications UI); approve it, confirm the creator gets a distinct outcome notification.
3. Campaign calendar: open a campaign with 2+ scheduled/draft posts, confirm the campaign's calendar view shows only that campaign's posts; open the regular `/launches` calendar, confirm it still shows everything exactly as before (no accidental filtering leaking in).
4. Pillar analytics: create a pillar with 2+ published posts under it (via ideas → converted drafts → published), open the pillar's analytics view, confirm numbers roll up correctly; confirm the brand-level and campaign-level reports are unaffected when no pillar filter is applied.
5. Reviewer assignment: assign one specific non-admin user as a brand's reviewer, confirm that user can now approve that brand's posts, confirm a different non-admin/non-reviewer org member is correctly blocked, and confirm an `ADMIN`/`SUPERADMIN` can still approve regardless. Then remove all reviewers from the brand and confirm it reverts to "any admin can approve," exactly as before this extension existed.
6. Full regression: create and schedule a plain post with no brand/campaign/idea at all — confirm zero behavior change, exactly as required in every prior phase.
7. Do not commit anything without being asked to.

## 4. Definition of done
All four extensions work end-to-end, are built entirely on existing infrastructure (Notifications, calendar, analytics report, CASL/role system) with no new subsystems, and every previously-shipped feature and every pre-existing plain-posting flow behaves identically to before this prompt.
