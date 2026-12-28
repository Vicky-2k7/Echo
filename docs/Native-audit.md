# ECHO 0.18 · Android playtest evidence

[Build 15](https://github.com/Vicky-2k7/Echo/actions/runs/52325532594) · [Source](https://github.com/Vicky-2k7/Echo/commit/4a6678361c0f9a4ae41f4b7577de43339eb66cee)

## What changed after phone feedback

The native player was using metre-like dimensions in a smaller grid. A 1.49 eye line could clear the wall mask while entering a lintel at 1.41. Mobile.EYES is now 0.97, about 1.53 m at the chosen grid scale. The actor uses 0.635 units per metre. Movement checks a circular footprint of radius 0.155 in short steps and allows sideways correction only towards an open lane. The camera keeps horizontal FOV across aspect ratios. No full vertical capsule or arbitrary slope solver is implied.

Touch layout uses a floating analogue stick, an 11.5% dead zone, independent look finger, circular actions, left-handed mirror, reach and scale presets, optional gyro and vibration. The default horizontal view is 92 degrees. Move to the outer ring for sprint. Use Low for crouch. Pause to change view, open the journal or tune settings.

The new surfaces.jpg is an original generated atlas of wood, moss and two fictional creature faces. Native/visage.gd attaches a sculpted surface to the neck joint. The shader moves the jaw and lights the eyes. Native/palms.gd adds multimesh leaf crowns at the first approach. The ten skies and sun angles vary. Existing island meshes, procedural rigs and audio remain in use. Three supplied clip timelines were sampled for composition, reflections, lighting and material targets. The identity of the requested pair remains uncertain. The internal concept sheet is art direction only.

## Executed checks

From the repository root use a disposable user data directory. The Godot scripts below were exercised locally with Godot 4.8 headless. The Android build uses 4.4.1.

|Script after godot --headless --path Native -s|Result and scope|
|---|---|
|../tools/voyage_test.gd|Repeated passes from arrival to the last choice through ten maps and nine crossings. Feeds analogue vectors and known puzzle answers, no teleport or enemy suppression. Survivors had 24 health in these runs. Does not test unaided puzzle discovery.|
|../tools/practice_test.gd|Synthetic taps through pause and ten rehearsals at 1280 × 664. Checkpoint contents identical after saves, restored campaign, changed all four presets and checked shadow switch.|
|../tools/walk_test.gd|60 crossings at 15 doorway lines, both directions and 30/60 updates per second, plus initial lock check. Grid neighbours checked across ten islands. Layout checked at 32 size, reach and handedness combinations.|
|check.gd|Both endings, loss and recovery, direct position route checks and camera axes passed.|
|../tools/menu_test.gd and ../tools/input_check.gd|Rotation, map, pause, simultaneous synthetic move/look, four sensitivities and inversion combinations at three sizes, optional record read and reload at two seeds passed.|
|../tools/rooms_test.gd|Six room transitions and optional discoveries passed with position setup.|
|../tools/access_test.gd|All six room approaches, record pickups and returns passed via movement input starting at island spawn. Discovery requirements were preset.|
|../tools/rescue_flow.gd|With a temporary SQLite database, ECHO_ISOLATED_TEST=1 and isolated XDG_DATA_HOME, walked to supplies, rejoined the mission, reached the downed player and extracted. The other client saw stage three and the campaign file stayed identical. The request came from a test client.|
|../tools/panel_test.gd|Eight pages including the largest rescue menu at three viewport sizes passed bounds checks on Godot 4.8.|
|netcheck.gd|Local rescue server passed. Python unittest and test_relay.py also passed including concurrent credit and offline polling.|
|python -m unittest test_rescue|Two tests passed, including 50 consecutive rescue completions in a private temporary database with a controlled clock. Confirmed Explorer, Rescuer, Silver, Gold and Platinum thresholds, Bro recognition after three rescues and no second win on a repeated final step.|

## Acceptance limits

No personal playthrough on Android or physical phone test. No sustained battery, heat, presented frame rate, frame pacing or sensor measurements. No full collision-to-render survey, face close-up approval, motion capture, terrain IK, photorealistic architecture, fluid solver, seamless streaming, full tactile map, complete legacy inventory or public Discord service. Real rescue requires a trusted server, with no two-phone or public matchmaking certification. Do not rely on client-reported mission positions for competitive rewards. See Release-checklist.csv for the historical checklist and current mobile rows.

## Emulator regressions

[Run 13](https://github.com/Vicky-2k7/Echo/actions/runs/52322823057) reached gameplay but the fixed practice tap sequence reached Settings. Its background covered just the title. Page sizing now measures all controls after adding actions, and the test taps measured button centres and requires an entry log per island.

[Run 14](https://github.com/Vicky-2k7/Echo/actions/runs/52324004213) captured each island and a complete Settings panel. The Pier Nine notice obscured the street. The next change sizes labels by camera depth, switches nearby targets to a plus sign and keeps the full action in the HUD. Boughs now follow the baked conifer positions in the forest. The ridge displacement on islands 5 and 9 starts above 1.6 grid units to preserve walking clearance.

## Run 15 · Android 15 x86_64

The workflow built and installed 166,525,412 bytes with APK v2 signing. SHA-256 of the downloaded build artifact matched the generated manifest. Archive integrity and packaged face, atlas and bough resources checked.

`c1a6cf9547a594e171e38cb74b1a920bd86445d710511c43b3fc540272862ca3`

ADB launched New voyage, tapped during arrival, swiped move and look, paused, returned home, entered practice on each island and opened Settings. The first movement changed Z from 21.5 to 20.54 and yaw from zero to –0.407 radians. The ten practice entries were each confirmed in logcat. Reviewed all ten starting frames and Settings. The street now stays visible and the Settings panel encloses the actions. The distant trees and cliffs still show angular silhouettes. These are automated emulator captures, not a personal playthrough.

High preset, adaptive resolution, x86_64 software Mesa rendering. Two opening samples measured 21 updates in 5165 ms and 22 in 5252 ms. One approximately five-second sample per practice island follows. Short process-loop counts include renderer overhead. These cannot establish presented FPS, sustained stability, battery drain or phone GPU performance. The 30/60 targets remain open.

|Island|Updates|Milliseconds|3D scale at sample end|
|---|---:|---:|---:|
|1|23|5247|0.78|
|2|27|5063|0.66|
|3|25|5087|0.60|
|4|31|5015|0.55|
|5|39|5098|0.55|
|6|38|5055|0.55|
|7|35|5079|0.55|
|8|45|5005|0.55|
|9|44|5089|0.55|
|10|35|5050|0.55|

## Archived preview 12

# ECHO 0.17 · verification notes

[Build 12](https://github.com/Vicky-2k7/Echo/actions/runs/52318901999) · APK SHA-256 `27ab74466f330d1c933f871a873e383c3f094138f33c1bd5248c4a899e5a527d`

|Area|Evidence and remaining limits|
|---|---|
|Original geometry and clues|Native/10.bin through 15.bin, rooms.json and game.gd restore cellar, attic, service tunnel, graves, signal trench and dial. tools/rooms_test.gd exercises entry, discovery, save, reload and exit in each, plus five outdoor reverse clues. It uses direct position assignments.|
|Animation and camera|rig.gd generates skin weights and a 13-joint skeleton for the original mesh. Joint count and bending checked. Godot applies procedural walking, crouching, airborne, reach and injury poses. No motion capture, terrain IK or full manual visual review.|
|Environment and sound|ground.gdshader, stone.png, game.gd, skiff.gd and foley.gd supply procedural relief, dampness, rain, lighting changes, steering, wind, waves, steps, chains and street sounds. Sound balance and GPU cost remain unmeasured on hardware.|
|Enemies|Pier Nine has three additional pursuing characters. Dedicated zombie anatomy, crowd avoidance and full island-specific AI remain open.|
|Rescue|Server tests cover winning, same-pair rewards, UTC day streaks, expiration, registration of helpers and private listing. tools/rescue_flow.gd ran locally with a fresh XDG_DATA_HOME and fresh ECHO_DB. The helper returned to the menu after collecting supplies, rejoined, reached the survivor and extracted. The owner saw success and the helper's campaign file remained byte-identical. No WAN or two-phone sign-off. Client-reported positions and losses still require validation before a public rollout.|
|Android|Debug APK installation, new voyage and swipe smoke test on an Android 15 emulator. Synthetic controls, route and two-client loopback tests are separate. Sustained physical performance, full manual playthrough and all historical requirements remain unverified.|

## Archived notes for Preview 11

# ECHO 0.16 preview · port audit

The release request covers a native Android game with the entire v0.15 campaign, reference-quality rendering, full social rescue, sustained physical tests, verified packaging, public delivery and requirement-by-requirement evidence. This first migration keeps the original distribution and its documentation intact. Earlier design suggestions for hunger, thirst and rations were superseded by the explicit request to remove them.

The table groups related requests. “Route” means the Godot headless runner traverses the navigation cells programmatically, calls interactions with correct inputs and checks stage changes. It cannot establish visual quality, readability, real player pathfinding or frame rate. Browser evidence in QA.md applies to v0.15 only.

|Scope|Implementation and actual result|Outstanding verification or work|
|---|---|---|
|Prior code, decisions, clips|Reviewed source, QA, graphics brief and sampled down.mp4, downll.mp4 and download.mp4 across their timelines. The train clip shows terrain layers and smoke. The racing clip shows PBR, instancing, shadows and wet roads. The city clip shows moving traffic, emissive signs, reflections and particles.|Two other original clips unavailable. Full viewing and visual match unverified.|
|Game architecture and assets|Native/project.godot, coast.gd, worlds.json, 0–9.bin. Godot builds an ArrayMesh per island with quantized positions, computed face normals and baked vertex colors. Layouts and mesh data come from v0.15. Original Explorer.glb, injury sound and decoded Mourner recording reused. No video assets imported.|Material and object semantics lost during mesh conversion. No continuous streaming or parity with dynamic v0.15 props.|
|Launch and branding|game.gd home, pause, settings, new voyage and continue. Headless startup passes.|Opening film, splash, outfit, profile achievements, replay selection and full options incomplete.|
|Movement and input|game.gd look, _input and _process. Four camera axes pass default headless vector test. Grid clearance, crouch, sprint, jump, stamina, flashlight, touch stick and touch look implemented.|Physical multitouch, sensitivity, inversion, handedness, haptics, remapping, FOV, transitions, climbing and swimming need work or device tests.|
|Forgotten Island and Whispering Forest|Route passes diary, brass latch, bedroom, bell sequence, forest log and crouching at the white roots.|Attic, cellar, second key pickup, movable furniture and castaway scenes incomplete.|
|Pier Nine|Route passes orders, pharmacy, ambulance, port and gate. Path uses the collision grid.|Full zombie crowd, unique animations, vehicle sounds, fire, alternative key orders and first-time UX pending.|
|Cursed Village|Route passes diary, cottages, both lamp reveals, four bowls, well and arch. Corrected landing and navigation gate.|Cinematic transformation, moving doors, reflections, unique antagonist and final pursuit incomplete.|
|Mountains and Expedition|Route passes rope, face, seam, quartz, fuse, receiver and source.|Climb animation, resonance effects, continuous tuning and aerial threats pending.|
|Shadows, Ruins and Forbidden|Route passes eclipse, darkroom, mirror directions and electrical timing.|Exposure, interactive rays, storms, hiding, alternate approaches and creature behavior need full playtesting.|
|Treasure, decisions and ending|Route passes ring answers and both fires. Both ending functions invoked and distinct journal results checked. Survivor count affects returned voices.|Ending movie, all optional outcomes and replay progression incomplete.|
|Sea passages|Nine simulated steering runs complete using game physics. Water shader displaces vertices.|Boat mesh, audio, wake, obstacles, changing coasts and cinematic arrival incomplete.|
|Documents, clues and environments|lore.json carries ten original texts. game.gd selects alternate sites, adds rare and survivor-dependent text, supports paused reading and journal.|Missing secret rooms, full reverse seals, photos, paper textures, animated hands, evening events and thorough back-button tests.|
|Guidance and map|AStarGrid2D, route arrows, destination, drop warnings, optional record, bearing and route map. Three assistance levels.|Grid routing tested. Visibility, occlusion, optional markers and full legend need visual tests.|
|Survival and loss|HP, damage, supplies, rest, grace, healing, pursuit, local recovery. Route exercise checks loss and restore.|Bleeding, injury classes, detailed inventory, battery, AI rescue and individual enemy behaviors incomplete.|
|Graphics|ground.gdshader, water.gdshader, ambient and directional light, sky, shadows, fog and time-varying roughness.|No claim of photorealism. Detailed PBR maps, HDRI, GI, screen and planar reflection, volumetrics, ray marching, realistic weather, fluid and destruction simulation, cinematic post effects and physical foliage remain.|
|Characters and audio|Single static explorer mesh with positional motion. Spatial injury and Mourner effects. Encounter probability uses lamp, weather, elapsed time and stage.|Skeletal animation, IK, third person, believable enemies, animation blending, unique island soundscapes, surface footsteps and full suspense director missing.|
|Saves|Atomic native checkpoint file and separate preferences. Route exercise reloads ending and recovers after lethal damage.|No Android WebView save importer. No cross-device sync, durable backup or full corrupt-save recovery.|
|Rescue and social|beacon.gd, game.gd, rescue_server.py. Private codes, public listing, claim, three ordered objectives, reconnect via code, rank and repeated-pair counts. test_rescue.py and netcheck.gd exercise local server logic and two native HTTP clients.|No hosted endpoint, Discord, invite links, mutual friends, verified streaks, account recovery or full anti-cheat. Client coordinates and loss reports are trusted. No production deployment or physical two-device test.|
|Performance|Four scaling presets, shadows, frame cap and dynamic 3D resolution. One batch per static island. Mesh loads synchronously.|No physical Android 30/60 FPS, sustained battery, thermal, GPU, memory, culling, streaming, LOD or latency sign-off.|
|QA and delivery|check.gd and netcheck.gd pass locally. Native workflow builds separately. See Actions for each individual result.|No full manual playthrough, every-menu pass, five-video review, production signing or commercial release sign-off. This grouped register is incomplete at individual historical prompt level.|

## Additional headless checks

Godot 4.8 ran tools/input_check.gd with seeds 0 and 1. Each run checked seven touch buttons at 1280×720, 2400×1080 and 1024×768, diagonal look with four sensitivities and four inversion states, two simultaneous injected touch IDs and the ten optional field records. Each record was opened at its position, the game clock was checked while paused, the return signal was triggered and the journal was reloaded. Both runs passed after excluding alternative sites within 1.8 cells of other objects. These are synthetic controls and scripted placements. Physical gestures, appearance and completion by an unfamiliar player are still unverified.

## Native preview 11 release evidence

[Run 52253040859](https://github.com/Vicky-2k7/Echo/actions/runs/52253040859) built the Godot resource pack, compiled the Android library, verified the APK v2 signature and checked the bundled scene, explorer and final island. The emulator installed the package, entered a new voyage, injected movement and look gestures and captured the resulting frame. Screenshots and checksums are attached to the [prerelease](https://github.com/Vicky-2k7/Echo/releases/tag/v0.16-preview.11). Android 15 x86_64 ran on software-rendered Mesa. No device frame rate or thermal claim follows from this run.

The independently downloaded Actions artifact matched its included APK SHA-256 checksum `b4e208f1cd02779a88c46984f67b93c81bb5c6971f1de7b73372c9a7eb92523b`. See [the master prompt checklist](Release-checklist.csv) for outstanding requests. No complete physical or manual playthrough has been performed.
