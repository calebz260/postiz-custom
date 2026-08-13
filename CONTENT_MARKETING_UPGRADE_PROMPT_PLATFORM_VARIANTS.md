# Prompt: Finish the Content-Marketing Upgrade — Platform-Specific Content Variants + Full Regression Pass

Copy everything below this line into a CLI Claude Code session opened in the root of this repo (`postiz-app`).

---

You are a senior full-stack engineer continuing work on Postiz (production social-media scheduling platform). A prior phase already shipped Brand management, Campaign planner, Content idea bank, Content pillars, Draft creation, Approval workflow, Media selection (reused), Schedule-approved-post gating, Publishing status, and a Basic analytics report. **Verify all of that is intact before changing anything** — do not assume it, check it:

- Schema: `libraries/nestjs-libraries/src/database/prisma/schema.prisma` has `Brand`, `ContentPillar`, `ContentIdea`, `Campaign` models, plus `Post.brandId` / `Post.ideaId` / `Post.campaignId` / `Post.approvalStatus` (enum `ApprovalStatus`) — all nullable/defaulted, additive.
- Backend: `apps/backend/src/api/routes/{brands,campaigns,content-ideas,content-pillars}.controller.ts`, matching DTOs under `libraries/nestjs-libraries/src/dtos/{brands,campaigns,content-ideas,content-pillars}/`, matching service+repository under `libraries/nestjs-libraries/src/database/prisma/{brands,campaigns,content-ideas,content-pillars}/`. Approval endpoints live on `apps/backend/src/api/routes/posts.controller.ts` (`GET /posts/approvals/pending`, `PUT /posts/:id/approval`), gated by a `Sections.APPROVALS` CASL policy, enforced in `PostsService` only when `brand.approvalsEnabled === true`.
- Frontend: pages at `apps/frontend/src/app/(app)/(site)/{brands,campaigns,content-pillars,idea-bank,approvals}/page.tsx` with matching components under `apps/frontend/src/components/{brands,campaigns,content-pillars,idea-bank,approvals}/`, wired into the nav in `apps/frontend/src/components/layout/top.menu.tsx`.

If any of the above is missing or broken, stop and fix/report that first — do not build on top of a broken foundation.

## Correction to the schema workflow (important)

This project does **not** use `prisma migrate dev` / migration files — there is no `migrations` folder. Schema changes are applied with `pnpm run prisma-db-push` (defined in the root `package.json`, wraps `prisma db push --accept-data-loss`). After any `schema.prisma` edit, run `pnpm run prisma-generate` and `pnpm run prisma-db-push` against your dev database — do not go looking for or creating a migrations directory.

## 0. Ground rules (same as before, still non-negotiable)

- Follow `CLAUDE.md` exactly: pnpm only; DTO → Controller → Service → Repository; domain logic in `libraries/nestjs-libraries`; never raw SQL; never hardcode a specific provider's logic into generic files — extend the `SocialProvider` interface (`libraries/nestjs-libraries/src/integrations/social/social.integrations.interface.ts`) and implement per-provider instead; lint only from the repo root.
- Postiz is live in production. Any schema change must remain additive/nullable. Do not alter the shape or meaning of any existing field, including the ones added in the prior phase.
- **Never edit an existing Temporal workflow file** (`apps/orchestrator/src/workflows/post-workflows/post.workflow.v1.0.5.ts`, exported as `postWorkflowV105`) or its activities (`apps/orchestrator/src/activities/post.activity.ts`) in place. This feature does not require any workflow change — variants are purely a content-authoring concern resolved before a post ever reaches the workflow. If you find yourself needing to touch the workflow, stop and reconsider the design; you're almost certainly overcomplicating it.
- Reuse before building: the multi-integration mechanism already exists — one `Post` row per `Integration` sharing a `group` uuid, linked via `parentPostId`/`childrenPost`, each row with its own `content` and provider-specific `settings` (discriminated by `__type`, DTOs under `libraries/nestjs-libraries/src/dtos/posts/providers-settings/*.dto.ts`). The frontend already has a per-integration selector in the post editor: `apps/frontend/src/components/new-launch/select.current.tsx`, `show.all.providers.tsx`, and `providers/high.order.provider.tsx`. **Platform-specific content variants is a UX feature on top of this existing mechanism — it is not a new data model.**

## 1. What "Platform-specific content variants" means here

Today, when a user selects multiple integrations for one post, Postiz already stores separate `content`/`settings` per integration (via the `group`-linked `Post` rows), but the editor experience around this needs to become a first-class, discoverable feature rather than an incidental side effect of the multi-integration mechanism, specifically:

1. **Explicit per-platform content authoring in the draft editor.** In `apps/frontend/src/components/new-launch/` (the post/draft editor used by both direct post creation and "Convert to draft" from the Idea Bank), make it visually explicit that each selected platform has its own editable content variant — not just a shared textbox with per-provider settings bolted on. Study how `select.current.tsx` and `show.all.providers.tsx` currently switch context between integrations, and make the variant-per-platform relationship an intentional, labeled UI affordance (e.g., a visible "content differs per platform" indicator and an explicit "copy content to all platforms" / "customize for this platform" action), reusing existing form/tab primitives from `@gitroom/react/form/*` — no new design language.
2. **Brand/pillar-aware default**: when a draft originates from a Content Idea or is tagged to a Brand with `guidelines` set, the initial content proposed per platform should still be a single shared base the user edits into variants — do not auto-generate divergent AI content unless that's already how drafts are created elsewhere in this codebase (check `apps/frontend/src/components/launches/ai.image.tsx` and any existing AI-assist entry points before adding a new one; if no AI content-adaptation feature exists yet, do not invent one now — stay scoped to the editing UX, not new AI generation).
3. **Persist and round-trip correctly**: confirm that saving a draft with divergent per-platform content already round-trips correctly through the existing `PostsService.createPost` / `PostsRepository.createOrUpdatePost` path (it should, since the underlying mechanism is unchanged) — add coverage/verification, not new persistence logic, unless you find an actual bug in how variants are read back into the editor on edit.
4. **Campaign/Approval interplay**: if a post belongs to a campaign/brand with `approvalsEnabled`, all platform variants of that post (the whole `group`) must be covered by the same approval gate — verify `PostsService`'s approval check (search for `approvalsEnabled` in `posts.service.ts`) applies at the group level, not just to a single row, and fix only if you find it doesn't.

## 2. Scope boundaries

- Do not add a new Prisma model, new Post field, or new backend endpoint for this feature unless you find during implementation that the existing `content`/`settings`-per-row mechanism genuinely cannot represent something required (unlikely — confirm this by reading the code, not by assuming). If you do need a new field, it must be nullable/additive, following the same convention as the previous phase.
- Do not touch the Temporal workflow, `Tags`/`TagsPosts`, or any provider (`*.provider.ts`) file's posting logic — this is purely an editor/authoring UX change.
- Do not change how single-platform posts behave — a post targeting one integration must look and behave exactly as it does today.

## 3. Full regression + interop verification pass (do this regardless of how much new code the variants feature needs)

Now that Brands, Campaigns, Content Pillars, Idea Bank, Approvals, Publishing Status, and Basic Analytics are all live together, verify they interoperate correctly as a system, not just individually:

1. Create a Brand with `approvalsEnabled: true` and a logo (media picker). Create a Campaign under it. Create a Content Pillar. Create a Content Idea tagged to that brand/pillar/campaign. "Convert to draft" — confirm the resulting post carries `brandId`, `campaignId`, and `ideaId` correctly, and that the idea's status flips to `CONVERTED`.
2. Add 2+ platform integrations to that draft, give each a distinct content variant per the new editor UX, save it. Reload the editor and confirm each platform's variant round-trips correctly (no cross-contamination between platform rows).
3. Attempt to schedule/queue that draft without approval — confirm it's blocked (per `brand.approvalsEnabled`), and that it shows up in `GET /posts/approvals/pending`. Approve it via `PUT /posts/:id/approval` (or the Approvals UI) and confirm it can now be scheduled, and that **all** platform-variant rows in the group move together, not just one.
4. Confirm the Campaign's Publishing Status view reflects this post correctly, and that the Brand's Basic Analytics Report includes it once published (or shows it as pending if not yet published — check what the report actually surfaces for unpublished posts and make sure it's not misleading).
5. Create a second, completely plain post with no brand/campaign/idea (the classic pre-existing flow) — confirm it schedules and publishes with zero friction, exactly as before all of this work started. This is the single most important check: **an existing user who never touches any of the new features must see no behavior change whatsoever.**
6. Typecheck/build both `apps/backend` and `apps/frontend` from the repo root with pnpm. Confirm `pnpm run prisma-db-push` still applies cleanly.
7. Do not commit anything without being asked to.

## 4. Definition of done

- Platform-specific content variants are an explicit, discoverable editing capability in the post/draft editor, built entirely on the existing multi-integration mechanism.
- Every feature from the original list (Brand management, Campaign planner, Content idea bank, Content pillars, Draft creation, Platform-specific content variants, Approval workflow, Media selection, Schedule approved post, Publish post, Publishing status, Basic analytics report) is verified working together end-to-end, not just in isolation.
- Zero regression to any pre-existing flow, especially plain single-platform posting with no brand/campaign/approval context.
