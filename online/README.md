# EMBERFALL online cutover

The authoritative game state lives in Supabase project EMBERFALL-Frankfurt. The browser sends intent only; server validates ownership, costs, unlocks, battle seed/replay and awards. One revision and request UUID per operation, atomic row lock and compare-and-swap prevent duplicated rewards and lost writes. Repeated request UUID returns the last committed response. Active battles persist across reloads and devices. Fastest existing battle animation sets the minimum completion time. Leaderboard uses only post-cutover server-confirmed wins, not email addresses or editable legacy counters.

## Deployment
1. Apply online/schema.sql to EMBERFALL-Frankfurt (additive).
2. Deploy supabase/functions/ember-online/{index.ts,engine.js,rules.js} as ember-online, verify_jwt=true. It validates the caller with Supabase Auth and uses the pre-existing server-only service-role environment.
3. Publish root HTML and three changed frontend scripts through Cloudflare Git integration. Confirm new script versions on production.
4. Apply online/finalize.sql to remove legacy player_progress write access. Old snapshots remain readable by their owners; no existing profile data is deleted.
5. Check Auth Site URL / redirect allowlist includes https://emberfall.deyxeno.workers.dev; email delivery for confirmation and recovery requires a working existing SMTP configuration.

## Migration
First authenticated load initializes from the existing server player_progress, player_heroes, player_formation, and verified final winter claim. Client legacy localStorage is never trusted or overwritten. It can be exported on-device or archived under the signed-in account for manual audit (one immutable snapshot per account). Legacy client currencies, cards and equipment cannot be automatically credited: they were editable without authoritative history. Archive preserves data without enabling forged rewards. Existing server counters were client-writable before cutoff, so the leaderboard starts from verified victories only. The old tables remain intact.
No new summon or Citadel encounters were invented: existing card acquisition, atlas and dungeon rules are server-side; existing winter calendar and Citadel status remain available.

## Tests
Run `node --test tests/online-rules.test.mjs` (Node 22+). The server bundle contains the existing battle/gear logic; regenerate/verify parity if those rules change. Integration QA: actual signed-in temporary QA account, concurrent begin, duplicate finish, early finish, invalid stage, direct write rejection, archive isolation, rank and reload.
