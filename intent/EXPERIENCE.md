# Interactive research observatory — owner-aligned direction

Decision date: 2026-12-07 ICT. Status: experience direction approved for implementation planning/prototyping; implementation and visual acceptance of this next slice are still pending. The owner explicitly requested this handoff for T3code. This is the current product direction, superseding the earlier CI-first recommendation where sequencing conflicts.

## Product goal

Turn the accepted miniature observatory and its entire celestial setting into an explorable research environment. Use selected satellites of all three planetary systems and selected luminous nebula dust clusters as key points of ideas. Readers can rotate, zoom, select, navigate and follow a guided visual journey between them.

TopGit–AAIF research deliberately spans many areas, including media/video production pipelines, tools, compute and agent systems. Preserve that breadth. Do not assume every finding concerns agent architecture or force a permanent industry taxonomy onto the three planets.

The environment is the discovery experience. A finding, its evidence and the original report must also remain readable through ordinary stable HTML links.

## Approved spatial vocabulary

| Scene element | Experience role | Reader action |
| --- | --- | --- |
| Observatory | Home and orientation point | Choose a suggested journey, Radar run, or the text/search route; return to the overview. |
| Three planetary systems: Jupiter, Saturn, Mars | Distinct explorable regions | Select a system to approach it; orbit and zoom around the selected region. Do not freeze each planet into a single subject category. |
| Selected satellites | Prominent idea/finding anchors | Select an identifiable, labelled anchor to focus it and read its summary. All three systems participate in the experience. |
| Selected luminous nebula dust clusters | Additional idea anchors, emerging findings or exploratory branches | Approach/select a cluster and open its associated idea; provide a generous selectable region. |
| Temporary light paths | Curated relationships and the active journey | Reveal relevant next points and explain why they connect, including links across planetary systems and the nebula. |
| Galaxy, remaining dust and environmental detail | Spatial depth, identity and atmosphere | Remain part of the navigable environment; not every visual particle needs a content action. |

Use the sky's approved daylight palette and the accepted material/sculpting quality. Preserve the observatory as the home-view visual baseline. Changes to camera architecture, celestial depth, navigation and content UI are authorized by this new direction; the old frozen-camera/celestial-stage restriction must not prevent them. Do not use this as permission to redesign the approved observatory geometry or materials.

## Information model and linkage

- A **run/report** records what a particular dated Radar session found. Preserve its source identity, timestamp and original context, including multiple runs on one day.
- A **finding/idea** has a stable ID and article URL, evidence status, sources and an update history. One finding can occur in several runs and several journeys without becoming duplicate articles.
- A **relationship** has explicit endpoints, a type and a short human-readable reason. Useful relations include workflow succession, alternatives, verification, updates/contradictions and transferable principles. Publish only defensible relations; similarity alone does not establish dependency or validation.
- A **journey** is a curated question or goal plus an ordered/branching selection of findings and explained relationships. Examples for planning include “Build a small video factory”, “Does a skill actually improve an agent?” and “What can free compute enable?” These are examples, not a claim that the historical corpus already supports every route.
- A **spatial anchor** maps to a finding. Keep its identity and location stable as journeys change. A different journey highlights a different subset of anchors and paths; it should not silently relocate the same finding. Multiple entry points may resolve to one finding ID.

Do not require the archive to form one fully connected graph. Isolated findings remain discoverable through runs, lists and search. Do not invent cross-domain bridges to make the scene look connected.

Avoid binding content capacity to astronomical moon counts. Select a readable number of prominent anchors per view and progressively expose more through navigation. Decorative particles and actual selectable idea anchors must be distinguishable. Do not label decorative dust as scientifically accurate moons or claim the scene is an orbital simulation.

## Reader journey

1. **Arrive:** home view shows the observatory and the three systems, galaxy and nebula as one coherent environment. Offer a small set of legible, editorially chosen questions plus Radar-by-date and ordinary content access. No mandatory flight or tutorial before reading.
2. **Choose:** selecting a journey highlights its first anchor and its scope. Establish where the reader is and where they can return.
3. **Approach:** selecting a satellite/cluster moves the camera to a composed local view. Retain the sense of a continuous place; never require free-flight skill to reach a finding.
4. **Understand:** open a compact mobile reading sheet with the question/title, key idea, why it matters and evidence status. Provide links to evidence, a proposed or completed experiment, and the standalone article. Clearly separate external claims, our learnings and results actually reproduced.
5. **Connect:** reveal a small relevant neighborhood, with reasons on the next links. For example, “Now that inputs exist, how can they be assembled?” Explain the transition in words as well as through camera/path motion.
6. **Continue or branch:** readers can select the next waypoint, choose a related branch, or freely explore another region. Show the active journey and current point; avoid displaying the entire archive's edges simultaneously.
7. **Read deeply:** open the full HTML article. Returning restores the selected finding, journey/run and camera state. Show the originating run(s) and subsequent updates as links.
8. **Return:** provide explicit previous-point and observatory-home controls. Distinguish journey backtracking from browser Back, which must keep its native meaning.

Candidate pilot route: observatory → satellite → nebula cluster → satellite of another system. Test it with one agent-related journey and one media-related journey. A shared finding/bridge is desirable only if the corpus supports it. Placeholder content must be clearly marked as a demo, kept distinct from real Radar findings and never presented as verified research.

## Interaction contract

- Drag rotates around the current focus, which can change from the observatory to a system, satellite or cluster. Pinch zooms; desktop wheel and keyboard equivalents are available. Sensible zoom bounds, clipping and focus distances must work at each scale.
- Tap/click selects an anchor; dragging must not accidentally open it. Handle multi-touch, cancelled pointers and interrupted camera travel without jumps or accidental navigation.
- Camera transitions are interruptible by direct manipulation. Reduced motion offers the same destinations without mandatory animated travel. A moving satellite's selected label and reading state must remain usable rather than requiring the reader to chase it.
- On mobile, selectable dust clusters use a larger hit region than their rendered specks. Labels should prioritize active/nearby points, avoid overlap, and remain legible against the bright sky. Expose equivalent named links/buttons outside the canvas for keyboard and assistive access.
- Scrolling in an open reading sheet/article scrolls text, not the universe. Make the interactive viewport clear and preserve ordinary page scrolling outside it.
- Keep timeline roles separate: the existing particle/fold scrubber controls physical animation, whereas dated run selection controls the archive. Do not silently repurpose one as the other.
- Static content, sources and route navigation survive no JavaScript, unavailable WebGL or context loss. Reader access must not depend on successful 3D initialization.

## Required technical evolution (implementation choices remain T3code's)

Verified baseline: `src/cosmos.ts` attaches its stage to the camera; planets are real meshes, the galaxy uses points plus a shader plane, and the nebula is a shader plane. Only six explicit Jovian moon meshes exist. `src/scene.ts` currently orbits a mostly fixed observatory target and hides celestial elements during close inspection/zoom. These are existing limits, not the requested endpoint.

- Move navigable celestial objects into a coherent world-space layout. A distant sky/background may remain camera-relative. Preserve an attractive reference-led home composition while allowing real camera-relative parallax and local inspection of all three systems.
- Give the nebula spatial depth appropriate to approaching and orbiting it. Layered procedural particles/instancing/shaders are acceptable; a separate expensive mesh per dust speck is unnecessary. No downloaded or generated-media asset is required.
- Add anchor selection/picking, focus-aware orbit/zoom, camera travel and home/previous state. Separate editorial content identity from render-object implementation.
- Retain deterministic generation, code-only assets, existing source/license notices, native article routes and reversible observatory animation. Do not couple navigation to that animation's single normalized timeline.
- Use progressive detail, instancing/batching and focused labels. Measure startup and sustained interaction on available devices; the existing expensive observatory plus added regions cannot simply be assumed mobile-ready. Report real-device gaps honestly.
- Remove two-entry assumptions when content grows: Vite HTML inputs, test fixtures/counts, and UI copy currently enumerate the two seed entries. Content growth must generate its own routes and counts.
- WOMAN/OCEAN/BRAIN are existing glyph modes. They must not become a second conflicting navigation taxonomy. Integrate them only where they help this journey; do not mistake glyph morphing for an implemented archive or content graph.

## Delivery sequence

1. **Interactive spatial prototype:** selectable satellites in all three systems plus a selectable nebula cluster; focus/orbit/zoom, interruptible travel, previous/home and a readable sheet. Demonstrate the cross-region pilot route. Keep non-pilot anchors accessible through free exploration; no bulk ingestion is needed to prove navigation.
2. **Research-backed journeys:** reconcile a small historical batch with original Radar records; establish the run/finding/source/relationship/journey mapping and demonstrate agent and media routes. Keep invented demo data separate. Preserve idempotent import and editorial review before wider publication.
3. **Archive/discovery:** dated runs and finding update trails, accessible list/search and stable share routes from the same content source. Expand journeys as the corpus supports them; add feeds/share metadata subsequently.

Add repeatable checks/CI alongside these slices rather than treating the previous CI-first plan as a reason to postpone the experience prototype. Physical-device availability must not become an indefinite blocker; document gaps and make a reviewable build.

## Acceptance and handoff

- Home composition retains the accepted observatory craft and includes all three systems, galaxy and nebula. Local views demonstrate actual depth/parallax; celestial objects do not remain pinned to the screen during exploration or disappear simply because the reader approaches them.
- Readers can select a satellite in each system and a nebula idea cluster, rotate/zoom each region, follow the pilot route across regions, interrupt travel and return home without losing their place.
- Every content waypoint has a visible name, concise summary, evidence status, explained next relation and a stable full-article link (or an explicit demo label for non-production prototypes).
- Two different editorial journeys can refer to the same finding ID without duplicating it; run dates and article history remain distinct from spatial position. Unsupported cross-links are absent.
- Verify at 390×844 and desktop: touch selection versus drag, pinch transitions/cancellation, keyboard/focus, reduced motion, text scrolling, browser Back/state restoration, label collisions/overflow and WebGL fallback. Record real-device results or explicit gaps separately from desktop emulation.
- Run existing relevant geometry/material/content tests and add meaningful navigation/data integrity checks for this change. Preserve baseline tests' intent, adapting old stage/fixed-count assumptions where they conflict with the new direction. Report commands and failures accurately.
- Deliver reproducible source, clean-checkout build, home/local/detail screenshots, an uninterrupted cross-region navigation recording, exact revision and evidence notes in a feature PR. The owner reviews the new experience and visuals; publication remains a separate action.

This document records approved direction, not completed features. No production deployment, wholesale ingestion, new backend/auth system or generative-media pipeline is implied.
