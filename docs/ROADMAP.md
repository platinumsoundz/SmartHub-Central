# platinumsoundz Mass-Work Roadmap — 2026-12-13

Scope: 13 GitHub repos + 45 Roblox projects + Unity/JS/Roblox port branches.
Sources: improvement scan, github-archive findings/projects, unity-port (44 C#),
platinum-js-port, reverse-port-roblox, Studio playtests 2026-12-13.
Rules: existing systems first, no duplicates; sleeves/Sensei/Cipher/towers only in
The 5 Sleeves; Multiverse universal GTA/Fortnite-like; curated districts, never
pasted whole; one checked fix at a time; **no merge/publish without Ashley approval**
(Unity rule applied ecosystem-wide) and Valerie go-ahead for Roblox publishing.
Verification labels: read / written / syntax-checked / wired / playtested / published.
Most port code today is written/syntax-checked only — not wired, not playtested.

## Headline mass work

1. **Land breadth before adding breadth:** 157 open draft PRs in 5 Sleeves versions
   (Fighting 45, 3D 39, Roblox 33, 2D 29, Cipher 10, Unity 1) + port branches.
2. **Wire port packs:** Unity/JS/Roblox ports are additive stubs, no scenes/entry
   points/service wiring. One input owner, one HUD, one SleeveScreen per game.
3. **Protect clean base:** original Platinum Multiverse v1460, 0 server errors.
   Duplicate/FastTravel audit, then curated districts (Cookie Bakery, UFC first).
4. **Shared direction:** same controls/SleeveScreen/HUD/combat/canon everywhere,
   platform-native code; resolve proposal tuning (costs/XP/prices/frame data).
5. **Platform spine:** SmartHub reference integration, Guild launch contract,
   Sanctuary go-live gates, Assets canon/metadata, Studio export round-trips.

## PR triage order

| Order | Repo | Open | Action |
|---|---|---|---|
| 1 | Cipher-Scanner | 10 | Pause implementation PRs — not approved to begin; docs only |
| 2 | Fighting | 45 | Freeze new modes; land deterministic cores, training/replays; frame-data doc |
| 3 | 3D | 39 | Land companion stack in dependency order or cut; capture tuning |
| 4 | Roblox | 33 | Extract design decisions to docs; close superseded code; Studio arch wins |
| 5 | 2D | 29 | Verify core loop before collections; load test |
| 6 | Unity | 1 + port branch | Ashley review foundation + port; vertical slice |
| 7 | platinumbridge | 5 | Land overhaul exit pack or archive decision; purge runtime artefacts |
| 8 | SmartHub | 1 | Reference integration end-to-end |
| — | Sanctuary/Guild/Central/Assets/Studio | 0 | Main current; gates/contracts/metadata below |

Triage method per PR: keep (small, verified, dependency-first) / extract-design-then-close /
superseded-close / blocked-on-Ashley. No new PRs in a stack until its base lands.

## Per-repo fixes / updates

### 1. The-5-Sleeves-Game (Unity) — HIGH
State: Ashley final 3-mode; Android APK menu/loading good; story camera far/washed,
fighting fighters tiny, no fighting touch. Port branch `port/platinum-designs-unity`
44 C# (input/camera/HUD/SleeveScreen/touch substantial; rest stubs), reverse port added.
Fixes: namespace split Platinum vs PlatinumPort; input clashes Reload/Light, Sprint/Super,
Interact/Cancel; SleeveScreen bypasses PlatinumInput, D-pad Up actually M/button6;
flagship ability free binding; duplicate Party/Vehicle/Weather/MenuNavigation concepts;
HUD fighting bars always on, placeholder minimap/hotbar, canvas/EventSystem duplication;
README at repo root on port branch → move to docs/ before merge.
Wiring: bootstrap PlatinumInput+Hud+SleeveScreen (not PhoneMenu alias), camera target/
fighters, touch fighting connect to fighter, instantiate plain-C# systems in existing
managers, persistence/server validation, legacy Input axes check.
Checkpoint: Android APK — camera hip/aim/cycle, fighting touch, Xbox/PS prompts,
SleeveScreen nav/debounce, first-to-3 nonlethal. Then story slice Training Yard→First Tower.
Ashley: foundation merge, Roblox parallel status, character pipeline, online scope.

### 2. The-5-Sleeves-Roblox — HIGH
State: Studio boots, Multiverse clean base v1460 0 server errors; reverse-port branch
`port/reverse-designs` 8 Luau modules syntax-checked. PR stack ≠ Studio architecture.
Fixes: FastTravelService vs FastTravelServer coordinate drift; duplicate audit;
asset permissions/archived sounds; CarTuning DataStore graceful fallback; brand prompts
wired 0; Locations/FastTravel PlaceIds; profile/DataStore; teleport IDs after new
experience upload; flagship ability binding; HUD/class UI, ability effects, NPC/dialogue,
audio modules in 5 Sleeves place; scan live 5 Sleeves for Qwen partial work.
Wiring: reverse modules as ModuleScripts required by existing Quest/Combat/Loadout/
Party/Trade/Input services; no parallel services/remotes/DataStores; strengthen trade
escrow/ownership, loadout whitelist, story objective validation.
Checkpoint B (base regression) after every fix; S (5 Sleeves slice) for story.
Ashley/Valerie: publish go-ahead only after clean playtest; new experience decision.

### 3. The-5-Sleeves-3D — MEDIUM
Most playable slice; port branch `port/platinum-designs` 9 JS files.
Fixes: companion PR stack, CDN three.js, PWA cache, low-end phone performance,
byte-identical JS copies drift risk, canvas nametags ≠ three.js projection,
touch always mounted, SleeveScreen lifecycle, gamepad 0 only.
Wiring: entry-point imports, mount HUD/touch/SleeveScreen with callbacks, per-frame
gamepad/camera, server validation for economy/combat.
Checkpoint: browser desktop/mobile, offline PWA, touch/controller parity.

### 4. The-5-Sleeves-2D — MEDIUM
Best multiplayer design; port branch same 9 JS, 2D camera.
Fixes: collections before core-loop proof, hosting/scaling, anti-cheat/rate limits,
persistence backup, identical-copy drift.
Wiring: as 3D + server-authoritative validation for all rewards/trade.
Checkpoint: join→party→road→tower→reward end-to-end, Socket.IO load test.

### 5. The-5-Sleeves-Fighting-Game — MEDIUM
Playable local, no live online; port branch 8 JS applicable-only.
Fixes: general HUD + Arena HUD duplication, roster/animation pipeline, online scope
decision (rollback vs ghost/replay), accessibility input buffering/colour-blind.
Wiring: Arena.tick/hit/drawHud in loop, touch/controller to fighter.
Checkpoint: local first-to-3, training/replays, remappable controls, frame data locked.

### 6. The-5-Sleeves-Cipher-Scanner — LOW, gated
Concept only, not approved; 10 implementation PRs bypass gate.
Fix: pause implementation, privacy/location/child-safety design first if approved.
Ashley: explicit approval to begin, or keep docs-only.

### 7. The-Sanctuary — MEDIUM
0 PRs, main current, fail-closed gates. Work GO_LIVE checklist (owner/legal/staging),
moderation runbook, push/messaging live verification, staging smoke per gated feature.

### 8. The-Guild — MEDIUM
Sanctuary-derived code, identity mismatch. Audit keep/remove, define launch contract
(deep link, SmartHub entitlements, save/profile handoff), first titles Fighting/2D/3D.

### 9. SmartHub — HIGH spine
Google sign-in flag-off. One reference integration sign-in→entitlement→launch,
integration checklist per game, version contracts, Android retest.

### 10. SmartHub-Central — LOW-MED
Public catalogue. Automate snapshot-diff staleness in CI, download signing,
public claims = released builds only.

### 11. Platinum-Assets — MEDIUM
PA-ID manifests wired. Finish audio/comic metadata queues, licence/provenance fields,
canon versioning + mirror, consider LFS/release artefacts, per-platform playback checks.

### 12. Platinum-Studio — MEDIUM
Early foundations. Export/import round-trips, autosave/recovery, SmartHub gating,
ship one complete workflow before widening tools.

### 13. platinumbridge — LOW
Main stale Nov, overhaul unlanded. Land/archive decision, purge runtime artefacts,
extract shared-systems design note.

## 45 Roblox projects — classification

Checkpoint codes: B base regression, D district, P separate place, A archive extraction,
S 5 Sleeves slice. Full table in scan notes; summary:

- **Clean base:** platinum (Multiverse) — B after every fix.
- **Separate place:** 5sleeves (S), astronaut, biker_world, duvall_drive, elder_realms,
  hampton, kings_landing (rename IP), las_vegas (gambling policy), linhaven, mta_uk,
  need_for_drift, red_dust, robbing_sim (mega/OOM gate), stargrunts, vistech_5, zerolife.
- **District donor (curate, wire to existing systems):** bloxcraft, building_blocks,
  bushido (universal spells), cookie_bakery, forward, frown, horror, maze, monster_maze,
  naval_warfare, noob_defense, parkour_paint, practice_driving_sim, realistic_forest,
  roll_the_dice, run_fast_to_win, scape_classic, siege_wars, skate, sky_of_secrets,
  the_mines, trucking_mania, ufc.
- **Archive (extract audited snippets only):** escape_meme_obby, goodblockgame,
  josh74000, magic277, obby_kit.
- Mega-world gate (streaming/FPS/curation before wiring): elder_realms 315k,
  kings_landing 293k, robbing_sim 345k, josh74000 305k, zerolife 149k, duvall 123k,
  las_vegas 134k instances.
- Strip HD Admin/Lobby glue duplicates; verify asset permissions, branded/IP names,
  server-authoritative rewards (paid once) in every donor.

Order: protect base → Cookie Bakery + UFC districts → Bushido/Trucking/Monster Maze →
5 Sleeves slice (Elder Realms class pattern + UFC sparring + Bushido + Platinum dialogue) →
separate places MTA/Drift/Hampton/Biker/Red Dust/StarGrunts → mega-world gates → archive.

## Wiring / playtest checkpoints (all games)

1. Boot/compile: one input/HUD/SleeveScreen owner, no duplicate canvases/DOM/services.
2. Controls/UI: keyboard/Xbox/PlayStation/touch, camera, SleeveScreen debounce, no clashes.
3. Combat: first-to-3 nonlethal, recovery/respawn, meter/abilities/spells.
4. Systems one at a time: story, inventory/loadout, party/trade, economy, disease vs
   sleeve energy, vehicles/mounts; save/load; forged client values rejected.
5. Platform/scope: Android APK, browser, Studio; no sleeve leak into universal places.
6. Release gate: proposal tuning approved, duplicates resolved, Ashley approval.

## Ashley approvals needed

- Unity foundation + port branch merge; Roblox parallel-build status; online scope.
- Cipher Scanner begin/pause; Sanctuary go-live owner/legal; SmartHub flag-on features.
- Canon version pin; proposal tuning values (costs/cooldowns/XP/prices/frame data).
- Any merge/publish in any repo; Valerie go-ahead for Roblox new experience.

## Started 2026-12-13 (this pass)

Roadmap written; docs/ROADMAP.md pushed to port branches (see summary for commits).
No merges, no publishing, no code behaviour changed.
