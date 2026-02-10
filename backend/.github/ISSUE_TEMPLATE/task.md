## Context
We need a reusable way to identify the oldest registered user
for reporting and internal analysis.

## Target
- Module: user
- Layer(s): service, repository
- Files: src/modules/user/services/user.service.ts

## Goal
Expose a function that returns the user with the earliest creation date.

## Constraints
- Do not modify database schema
- Read-only operation
- No API endpoint required

## Non-Goals
- No UI changes
- No caching strategy in this task