# Launch Guide

## Goal

Launch a new live product with:
- a clean repository
- a clean Supabase project
- a clean Vercel project
- an Airtable/HubSpot/Excel-inspired operator UI

## Current status

This workspace is now the greenfield app root.

Two external setup blockers still exist on this machine:
- GitHub CLI is not authenticated
- Vercel CLI is not installed

Vercel account access through MCP is available, but the GitHub remote itself still needs to be created and connected.

## Recommended project naming

- GitHub repo: `company-enrichment-workspace`
- Vercel project: `company-enrichment-workspace`
- Supabase project: `company-enrichment-workspace`

## Launch order

1. Create the new GitHub repo
2. Push this workspace into that repo
3. Create the new Supabase project
4. Apply the schema contract from `supabase/greenfield-schema.sql`
5. Create a new Vercel project linked to the repo
6. Add all environment variables from `.env.example`
7. Deploy preview
8. Verify the first vertical slice end to end

## First production verification

- `/workspace` loads
- import creates dynamic properties
- row edits persist
- Claude enrichment runs
- setup screen explains provider state
- HubSpot connection is ready for mapping
