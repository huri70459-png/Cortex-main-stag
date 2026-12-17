# GOAL — PulseBoard
Status: DRAFT — awaiting S0 exit approval
Version: 1 · Created: 2026-12-17 · Owner: product

## Core goal (one sentence)
Let B2B product teams collect customer feedback, triage it, and publish a public
roadmap so customers can vote on items and get notified when status changes.

## Success criteria (measurable)
- SC1: A new org signs up, creates a board, and receives first feedback in < 5 minutes.
- SC2: Tenant-isolation negative suite reports 0 cross-tenant reads/writes.
- SC3: Billing lifecycle (subscribe → upgrade → failed payment → cancel) passes in Stripe test mode.
- SC4: API p95 < 300ms at 50 concurrent users; board page LCP < 2.5s, CLS < 0.1.
- SC5: 100% of MVP acceptance criteria have passing tests; coverage ≥ 80% domain logic,
       100% of branches in auth / RBAC / tenancy / billing.

## IN scope (MVP)
- Auth: email + Google OAuth, verify, reset, session revocation
- Multi-tenancy: org/workspace, tenant_id + Postgres RLS
- RBAC: owner / admin / member / viewer
- Feedback inbox: submit, triage, tag, set status
- Public roadmap board + voting
- Billing: Stripe seat-based, 14-day trial, customer portal, idempotent webhooks
- Notifications: in-app + transactional email on status change
- Settings: profile, org, members/invites, billing, data export
- Onboarding wizard to first value

## OUT of scope (parked → CHANGE_REQUESTS.md)
- Public REST API · SSO/SAML · native mobile apps · AI theme summarization
- Slack/Jira integrations · custom domains · advanced analytics

## Non-goals
- Not a full project-management tool. Not a survey/NPS builder.

## Approval
Approved-by: ____________________  Date: ____________
<!-- S0 cannot exit until this line is signed. Changes after approval require a DECISIONS.md entry. -->
