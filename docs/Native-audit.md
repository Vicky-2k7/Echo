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
