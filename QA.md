# Undertow 0.14 • 28 December 2026

The two final Qt WebEngine runs each passed 819 checks. This is the same suite at two landscape sizes. The complete browser check list and both timing samples are in [Browser-checks.txt](Browser-checks.txt). The count can vary between runs because some optional illustrations and injuries are random.

## What I played

I started a new voyage in the browser, inspected all ten shores and reached **Return the voices**. I used the displayed clues to choose the bell sequence, the three search answers, the four offerings, radio settings, mirror directions, grounding actions and final bearings. A controller stepped the running game, followed the route points using movement updates and steered all nine crossings. I paused the animation loop between decisions and skipped cinematics and intermediate boating frames. That exercise checks the connection between clues and controls. It cannot measure how quickly an unfamiliar person learns the game.

On Pier Nine I also used practice mode to inspect the starting street, change the tracked key by clicking the chart and walk to the ambulance. I tried the wrong compartment before finding the key. Closing the record restored control and the next route. I inspected the tunnel from its entrance using a staged save, and the map, mouse drag and scrolled Return button in the release browser build. The diary, village directions, forest root and the later challenges were inspected in the running game. No physical phone, external player or blind first-time tester participated.

## Regression coverage

| Area | Result |
| --- | --- |
| Campaign | New Game to the ending with step-based movement, choices, escape, nine crossings, save and resume, alternate ending and chapter replay. |
| Guidance | 61 route assertions counting repeats. All six Pier Nine key orders exercised map coordinates, wrong or cancelled searches, saved targets, retiring markers and the alarm route. The permutation test positions the player at search sites. The continuous campaign actually walks the guided route. |
| Records | 76 distinct titles, including alternate search order headings, four survivor notes, ten rubbings and the additional passenger records. Reloaded the combined test journal, reopened every title, checked text, scroll position and an on-paper arrow target of at least 44 × 44 CSS pixels, clicked it and checked for movement or lost time. The separate field tests cover Escape. |
| Mysteries | All ten optional placements, lamp checks, persistent discoveries, the existing cellar and nine further records. Four new rooms tested with entry, reload, walking to the record and back, and restoration of the surface pose. A prepared nine-record save exercised the optional epilogue. |
| Event system | Exercised random intervals across ten islands and forced effect types. Checked that the layout, current mission and bag stayed intact, checked chase suppression, rare markings and changed risk after recent events. Sampling does not exhaust every random sequence. |
| Controls and recovery | Direction and sensitivity checks, simultaneous pointers, drag release, simulated pointer-lock state changes and bad deltas, checkpoint, loss, restart, pause and settings. Also tested a pre-index journal entry and a saved optional tracking choice. |
| Audio and graphics | Offline stereo positions, distance attenuation and well cry and bell levels passed. Both shaders compiled and linked separately with software Mesa OpenGL ES 3.2. The browser ran the software fallback. |
| Rescue | Same-device recovery exercised in the browser. The Python relay test passed local HTTP game delivery, persistence, coordinate handling, invalid result rejection, concurrent credit and offline polling. No public multiplayer service was deployed. |

## Findings fixed during the pass

- Guidance could turn before the player cleared a corner. The guide checks body clearance and reduces unnecessary turns. A new edge cue covers off-camera starts.
- A glyph was missing in the Return button. Its drawn arrow stays in place when the rest of the page unfolds. The first version of the animation temporarily shrank the touch target below 44 pixels.
- The tunnel entry faced away from the record route. Entry now follows the first walkable leg. The exit remains accessible before and after reading.
- The cliff was described as a collected object. The second cable note asked for another cable. Both cable orders now send the player to the mast, and pinned errands no longer take over a final escape.

## Software rendering timings

Each sample measures nine update-and-render calls in Cursed Village on a shared Linux worker. Both tests ran with overlapping load. Times exclude display composition and input latency. They are not device frame rates.

| Browser viewport | Low median / worst | Medium median / worst | High median / worst |
| --- | --- | --- | --- |
| 844 × 390 | 28.7 / 122.0 ms | 54.1 / 122.2 ms | 163.3 / 235.5 ms |
| 960 × 540 | 44.4 / 110.7 ms | 73.2 / 97.4 ms | 378.9 / 905.0 ms |

The fallback missed a 30 fps budget in many samples. Start with **Low** when using software rendering. Test hardware WebGL, heat, battery, touch latency, haptics, Android Back, physical speaker balance and native pointer capture on real devices before release. Browser vibration was blocked during automated input. The Android source and matching browser asset are included. An Android SDK and Gradle installation were unavailable here, so no APK was built or signed.

## Release checks

The browser and Android HTML are identical. The JavaScript parsed, regeneration was checked and the tracked files were scanned for common credentials and private-key patterns. No new external assets were imported. The earlier explorer reference and sound files are unchanged. See [README.md](README.md) for provenance, installation and controls.

Gameplay commits on [Echo](https://github.com/Vicky-2k7/Echo)

- [decef88](https://github.com/Vicky-2k7/Echo/commit/decef88d474de17af5a28126f1b584c837f3147e) adds route selection, journal provenance and Pier Nine searches.
- [5a02cd4](https://github.com/Vicky-2k7/Echo/commit/5a02cd45922e687890f906f409266bf588256e18) adds the passenger mystery and four walkable spaces.
- [6054171](https://github.com/Vicky-2k7/Echo/commit/60541719895a87022b1c2f656e24a72e4a309db8) adds event pacing, interaction corrections, the fixed return arrow and regression tests.

Standalone game SHA-256

`77b18755148113ecbea0690608a704b010080eefbef22af78de613ae0d8b56ab`

---

# Archived Undertow 0.13 • 27 December 2026

## Campaign and navigation

Both browser runs (844 × 390 and 960 × 540) reached AUDIO TOTAL 492 with no failed assertions. Browser-checks.txt records the first run. These are repeated software checks, not independent human playtests. Verify.html uses its own save slot. The continuous run uses movement updates, boat controls and scripted puzzle answers. When the requested target matches the current objective the driver walks the actual guidance path, tests each step against the grid and checks interaction focus. Other scenarios use practice entries, simulated events or direct positioning. The suite includes 53 guided route checks with repeats.

The field tests cover ten paper pickups, the journal, scrolling to Return, Escape, save-state serialization, checkpoint recovery, torch-gated rubbings, the hidden cellar, out-of-order street keys, changing navigation mode and flipping the chart. Each island also runs 360 accelerated director ticks while checking that the objective and maze survive. This samples random events without exhausting their combinations. Existing tests exercise unassisted camera signs, puzzle retries, loss, restarting, practice isolation, crossings and both ending choices.

## Interactive inspection

I looked at the running game on all ten islands using practice entry and Qt WebEngine. On Pier Nine I inspected the opening arrows, read and closed the evacuation order with the pointer, checked the local chart, chose the cold box, verified the new direction and used the 180° button to see the pharmacy exit. Scripted walking and search inputs helped finish the run. The map legend originally had a missing direction glyph, now drawn as a path. A separate check of the torn print found the global game canvas style covering its text. The final build showed both the photo and the lamp rubbing beside readable text. I have not done an unaided human completion of every island or a study with new players.

## Performance and release limits

The software fallback took a median 45.5 ms to render the 720 × 333 sample and 109.1 ms at 960 × 540 in the wider run. These are short headless measurements under shared load. Full resolution is slow without GPU acceleration. Use Low on weaker devices. The shader pair compiled and linked in a separate ES context. The HTTP relay test passed. Audio checks measure generated signals and stereo attenuation. Device speakers, physical multitouch, GPU frame pacing, native pointer capture, Android builds and battery use still need device QA. Lighting events are temporary visual effects. Optional scene fragments use procedural illustrations and reuse motifs. Hints route around fixed obstacles and known traps, never predict enemy movements.

---

# Archived 0.12 playtest record

Tested on 26 December 2026. This is a playable campaign build for evaluation. It has no device certification or store approval.

## What ran

- **Interactive checks in the running HTML game** used Qt WebEngine’s Chromium browser in a headless Linux workspace. Mouse drags and button presses were sent through the browser widget. I checked visual landmarks, compass, camera elevation, launch, settings and the on-screen prompts. Viewports included 740 × 360, 844 × 390 and 1280 × 720.
- **Assisted campaign pass** started from New Game. I selected search sites, puzzle answers, inventory actions, camp stops and the seal ending. A separate test controller calculated walks on the collision grid, drove boat controls and advanced parts of the simulation. Screens were inspected between actions. This used the production page without free keys or forced mission completion. It was not a continuous hand-played phone session.
- **Automated checks** in Verify.html cover the game from a new save to the return ending and a reload, plus the alternative ending on replay. The continuous route steers between islands and calls movement updates. Separate tests place the character at known coordinates, change state and supply inputs to exercise hard-to-reach cases. The suite uses its own local save slot.
- **Independent relay checks** used a local HTTP server and temporary database. Python tested the game response, saved mission, coordinates, invalid result, concurrent credit and offline poll. No external players or live public service were involved.
- **Rendering checks** used the software renderer. Both WebGL shaders also compiled and linked in a separate OpenGL ES context. The browser’s hardware WebGL path remains unverified.

## Camera diagnosis

The two projection systems agreed about the camera axes. The code applied a negative sign to the default drag before projection. This made scenery track the pointer. The old right-and-down drag on Pier Nine turned north to about 334° and lifted the view. The same 110 by 62 pixel drag after the fix produced about 25° northeast and lowered the view. A left drag recentered the EXIT sign and an upward drag brought it back to its original height. I also checked a diagonal turn while walking toward the bungalow, a different mouse speed in Settings, and the view after landing in the village.

The browser also emitted impossible relative coordinates during an unsupported native grab. The old first-event filter missed later outliers. The current handler rejects outliers, releases a failing capture and retains drag input. I observed browser pointer lock becoming active, sent a controlled relative delta, and checked the resulting heading and elevation. I also saw automatic release leave the north heading intact, then verified dragging again. The Qt platform reported that native grabbing was unsupported. One explicit unlock attempt terminated the offscreen host. Sustained physical pointer lock and repeated unlocks on desktop browsers remain a release check.

Automated cases cover the four axes, four diagonals, independent sensitivity, inversion, concurrent pointers, release, capture and unlock event handling, movement while pursued, restart and checkpoint reset.

## Defects found during play

| Finding | Change and verification |
| --- | --- |
| The village arrival retained Pier Nine’s north-exit text | Reset temporary messages, injury flashes, lamp and gestures at landfall. |
| A medical pickup was inside a darkroom wall | Moved the pickup and checked that all available interaction sites can be reached. |
| The explorer could walk through the well and tables | Added solid extents and tested approach distance, inspection and extraction. |
| The climb could start with too little stamina | Restore stamina at landfall and show the 30-stamina requirement. Waiting or resting at camp recovers it. |
| The Listener spawned in rock | Moved its start to the ravine and checked movement and non-wall positions for all seven later threats. |
| A lit lamp or standing return exposed the player to the Negative | Added a stealth clue. The crouched, unlit return succeeded. |
| An invalid temple order or premature visit could confuse progression | Early interactions now give a clue. Wrong offerings reset the bowls. Repeated well use cannot duplicate the key. |

## Timing and audio

Both final runs passed the same **255 browser assertions**. Each included one full campaign route and the alternate ending. Counts include individual component assertions. They do not represent 255 playthroughs. A second assisted production-page pass also reached the return ending after the fixes.

| Browser viewport | Low median / worst | Medium median / worst | High median / worst |
| --- | --- | --- | --- |
| 844 × 390 | 18.4 / 20.6 ms | 36.9 / 41.7 ms | 96.3 / 107.0 ms |
| 960 × 540 | 22.1 / 28.8 ms | 41.3 / 52.4 ms | 107.7 / 176.4 ms |

These are nine warm update and render calls per preset at the village entrance with software graphics. They exclude display refresh and input latency. At 844 × 390 a separate live sample of 50 frames on Low averaged 23.3 FPS. The median interval was 34.7 ms and the 95th percentile was 77.6 ms. High is too slow in this fallback. Use Low on slower systems. Phone and hardware-accelerated results may differ.

The offline audio checks rendered stereo samples through Web Audio. A near test source on the left produced approximately twice the RMS amplitude on the left channel. Moving it to the right reversed the balance. At seven units the stronger channel fell from about 0.0236 to 0.00835. The isolated well cry and bell peaked below full scale. These tests measure routing and levels. Speaker balance and perceived fear on a phone still require listening tests.

## Remaining release work

The environments use procedural meshes and animation. The water includes moving highlights and an authored reflection in the well. Fog uses depth blending and atmospheric overlays. There is no full scene reflection pass, true volumetric simulation, scanned character art, motion capture or recorded voice cast. The seven later islands are compact and the mountain climb uses a handhold interaction. The final confrontation is a pursuit between two fires. Long-term difficulty, accessibility and pacing still need independent playtests.

Physical touch accuracy, haptics, workload over extended sessions, actual device frame times, Android lifecycle, hardware WebGL, desktop mouse capture, iOS file handling and two-device LAN rescue remain unverified. The workspace had no Android SDK, Gradle or connected handset. Android source is included. No APK was built or signed.
