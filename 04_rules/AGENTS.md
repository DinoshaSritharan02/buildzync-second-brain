# BuildZync Development Rules

## Source of Truth
Follow SOURCE_OF_TRUTH.md for the authoritative documents and maturity levels of each BuildZync component. A document version alone is not evidence of approval or implementation.
Older documents are references only where they do not conflict.

## Applications
1. Owner Mobile - Flutter
2. Contractor Web - Angular, including Site Supervisor
3. Admin Web - Angular
4. Shared Backend - .NET API and database

## User Categories
- Project Owner
- Main Contractor / Project Manager
- Site Supervisor
- Platform Admin

## Scope Restrictions
- No Supplier Portal.
- No separate Site Engineer application or login.
- No individual Worker login.
- No Super Admin role.
- No in-app support ticket system.
- No in-app money transfer.
- Private contractor invitations only.

## Git Workflow
- main: stable release branch.
- develop: integration branch.
- dev1 to dev7: assigned developer branches.
- Open Pull Requests into develop.
- Require team review before merging.
- Do not force-push shared branches.
- Never commit passwords, tokens or secrets.

## Development Rules
- Follow documented API contracts.
- Keep database migrations coordinated.
- Enforce authorization on the backend.
- Preserve audit records and status history.
- Do not expose contractor-private data to owners.
- Contractor must publish approved reports before Owner visibility.
- Record finance events; do not implement money transfers.

## AI Coding Assistant Rules
- Read the relevant canonical documents first.
- Do not invent APIs, database entities or requirements.
- Mark unresolved requirements as OPEN.
- Do not automatically commit, push or merge changes.
- Do not modify other repositories without authorization.
