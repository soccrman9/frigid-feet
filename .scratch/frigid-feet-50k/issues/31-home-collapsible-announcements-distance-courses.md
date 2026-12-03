# 31: Home collapsible Announcements & Collective Distance group and collapsible Courses

**What to build:** Keep the `Home` screen compact and scannable on initial load by moving **Announcements** to the top of `Home` (below `ParticipantProfileCard`, above `Event Info & Basecamp`), grouping it with **Collective Distance Together** inside a collapsible container that defaults to minimized with a glanceable header summary, and grouping **Courses** inside a collapsible container (defaulting to minimized) where each individual Course card is also individually collapsible.

**Blocked by:** 18: Home Event info, Announcements & interactive Course maps

**Status:** resolved

- [x] `Home` places a combined **Announcements & Distance** collapsible group directly below `ParticipantProfileCard` and above `Event Info & Basecamp`.
- [x] **Announcements & Distance** defaults to minimized on initial load, displaying a compact glanceable header summary with the Event-wide collective km total and Announcement count (including a non-color-only pinned badge/icon when pinned announcements exist).
- [x] Expanding **Announcements & Distance** reveals the full `Collective Distance Together` card (`collective-km-card`) and the pinned-first `Announcements` feed (preserving empty state and Event timezone formatting); `EventInfoSection` no longer renders the collective km card.
- [x] `Home` groups all Event **Courses** inside a collapsible `Courses` container that defaults to minimized on initial load, showing a compact header summary with Course count (and primary Course name when present).
- [x] Inside the expanded **Courses** group, each individual Course card is also collapsible (defaulting to minimized with Course name, `Primary Course` badge, and distance km visible in its toggle header) and expands on tap to reveal description, interactive Leaflet map preview (mounted lazily on expand so Leaflet initializes with real container dimensions), `.gpx` download, safe `https://` route link, and watch/phone help accordion.
- [x] All collapsible triggers use heading-wrapped `<button type="button" aria-expanded>` controls (no headings inside `<summary>`), `>=44px` tap targets, and leading rotating chevrons respecting `prefers-reduced-motion`.
- [x] Automated tests cover default minimized states, glanceable summaries, top-of-Home section ordering, expanding/collapsing both groups and individual Course cards, and all existing Event info / Announcements / Courses behaviors.

## Comments

- Implemented and verified with `npm run typecheck`, `npm test` (58/58 test files, 226/226 tests passing), and `npm run build`.
