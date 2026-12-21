# Echo · Undertow 0.10 — The Drowned Street

Start with the Field Guide. After opening the skiff choose the next level, hold Ahead and steer around red markers. Slow between the two amber dock lights. II pauses the voyage. Progress saves at the departure shore and on landing. The dock offers only the next level and Escape. The key is used on landing.

On Whispering Forest read the log northwest of the dock. At the white tree in the northeast tap Low, Use, then Take. The key appears at the roots. The HUD bearing is a straight line, so go around walls.

On Sunken Settlement dive in the east channel. Swim around the beam, take the lens, then return to the blue light. The west air pocket refills your lungs. Use the projector on the street north of the dock. Turn right to east and focus. Follow the gold trail and take the key. Pulse stuns patrolling zombies. The Warden cries out on sight. Mild mode substitutes a soft tone.

The Forgotten Island now includes a furnished entry gallery, reading desk, west bell cabinet, beds and curtains, a stocked attic and a piped cellar. Restore power at the far end of the gallery. Read Iri’s diary from the front of the desk. Move close to the study drawer for the bedroom latch. Open the west door and listen for the hinges. The cellar and attic remain separate explorable areas.

The explorer has a new portrait view, hair and facial geometry, harness and jacket details, smoother directional response, crouch transitions and landing compression. The motion is procedural. Large pieces of furniture obstruct movement. Small props and hanging decorations remain visual details. The portrait view is available on the first island and does not change the save. The static mesh is editable independently. The game uses its own procedural mesh so edits to the GLB do not automatically change gameplay.

Run python3 build.py --test to regenerate the main game, Android asset and isolated test page. Browser-checks.txt is the latest Qt WebEngine software-renderer run. The separate relay test uses localhost and simulated clients. Physical device performance and Android compilation are unverified.

## Character inspection

On the Forgotten Island pause and select Explorer. Drag to rotate and use Portrait to inspect the face. The repository includes a static mesh in assets/Explorer.glb. The animated model is generated in src/engine.js.



This is a playable expansion of Nightfall. The original game is unchanged. The new adventure uses a different save format. Old maze runs stay in Nightfall.

## First island update

Echo adds a masked Warden with moving hands, a shell mask and trailing robes. The Warden hunts on the Forgotten Island and wakes when the cabinet opens. Check the warning below your character. Seen means it can track you. Heard means it is following noise. Searching means it is investigating your last position. Distracted means it is chasing your stone. Ward means temporary protection.

During a hunt, turn toward open space and tap Stone. Walk low with the lamp off to avoid drawing attention. If the Warden is already within reach, use Pulse to stun it first. Your three stones return when you rest at camp. Thrown stones are temporary. Only your remaining count is saved.

The path cache is refreshed when the target changes cells and is reused when it stays in place. Camera culling is shared across renderers. Actual mobile frame rates remain unmeasured. Echo uses the same local save key as Dusk. Saves depend on browser origin, so opening a different file URL may give you a fresh profile. Do not keep both versions running against the same save.


This build adds a sun-space depth atlas, wood and fabric texture variation, edge light, porch details, foliage, sea ripples, adjustable camera distance, distance-based gait, joint bending, additional costume geometry, four sound layers and interior echoes. Use Settings to adjust camera distance. Turn Follow camera off for first person. For the best comparison try the same route in daylight and after dark.

Run python3 build.py to rebuild. The sound file in audio/ouch.wav is embedded during the build. To substitute a recorded performance use a 22050 Hz mono 16-bit PCM WAV in its place. The packaged voice is synthetic. Echo uses the previous relay protocol. No real voice actor, captured movement, external photogrammetry or full production art assets were added.

The test log lists the assertions from Qt WebEngine in software mode. Keep automation separate from your real save. Browser restrictions prevented direct phone audio and vibration testing. The preview is a timed input sequence with cuts and no HUD. Its 20 fps export is independent of real device speed.


The browser entry point inside this folder is Undertow.html. The separate single-file copy named Undertow-Salt.html contains the same game. Echo uses the Lantern save slot at the same web origin. New file URLs, devices and different addresses may have separate storage. Back up existing progress before starting a new game. Use a single tab per player.

Settings → Follow camera toggles first and third person. Near walls the view switches to first person. The first island uses animated 3D meshes with a WebGL renderer and a CPU fallback. The human is procedurally articulated, with a field bag, boots and individual limb poses. This is a stylized model. The movement is calculated from stride, joint angles and action state. It is not motion capture. Shading uses directional tones, lamp falloff, a torch cone, atmospheric coloring and simple contact shadows. Props are decorative where not interactive and some clipping remains.

Try collecting the blue bottle to the right of the dock. Go through the main entrance and watch for glinting shards just inside. Approach and clear them, jump over them or step on them. A cut costs health, triggers a synthesized reaction and leaves temporary marks. Untreated bleeding lasts 18 game seconds. Open Bag and tap Bandage to stop it. Blood marks are transient and the injury persists. Spatial sound uses a listener-relative Web Audio panner on selected noises including distant knocks, surf and pickups. Some sounds remain centered. Tap the page to enable sound. The voice clip was synthesized using FFmpeg Flite with the RMS voice. Use headphones to compare left and right while turning.

The software-renderer checks include cuts, debris removal, bleed persistence, treatment, jumping, the synthetic voice buffer, panner construction, pickups, stride, attic and basement. The GPU shaders were separately compiled and linked under OpenGL ES. Actual WebGL playback, speaker output, phone performance and Android compilation remain unverified. The gameplay clip is an automated sequence at 20 frames per second with camera cuts. The preview uses an offline rendering of the game sound graph, including synthesized voice, at selected positions and lighting conditions. It is not a live audio capture or a device frame rate measurement.

## Start playing
Open Undertow.html in a browser with JavaScript enabled. Turn the phone sideways. Some file previews block scripts or storage. For more reliable saves use the Wi-Fi instructions below. Tap the opening screen to enable sound. Use the same browser, address and port when you return. Local saves do not sync between phones.

Start a new game. Tap the introduction to skip. Move with the left stick, push up to sprint and drag the right half to look. Look at objects from about a step away and use the action button. Low crouches and can help avoid the Warden. Pulse buys a few seconds. Jump glowing red holes. The two meters show health and stamina. Open Bag for treatment or batteries. Tap the map to put it away. Pause opens notes and manual saving. Rest in the tent to recover and change your checkpoint.

## First crossing • spoilers
Go north from the dock. Read the diary in the east study. Take the brass latch from the east study and approach the west door from the central corridor. A side entrance also leads to the west wing. Use the bells in Sun, Gull, Moon order. The cabinet contains a key. Return south to the skiff. The attic has a chart and the cellar has a storm drain. You can spare a bandage for Nell on the northeast beach or walk away. Supplies are finite. Camp restores health and stamina.

## Rescue on a trusted private Wi-Fi network
Extract the entire folder on a Windows PC with Python 3.10 or later. Run Play.cmd. On other systems set BEACON_BIND to the host's LAN address and run python3 relay.py. Keep the host running. On both phones open http://HOST:8787/ replacing HOST with the host's private Wi-Fi IPv4 address. Avoid guest networks that isolate devices. The Windows launcher binds all interfaces. Do not expose it to the public internet.

After an actual loss tap Call friend. Share the code privately. The helper picks Rescue a friend at the main menu. Find a bandage on the west beach, locate the person in the named sector or room, stabilize them and carry them back to the skiff. The explorer may close the game after receiving the code. Return via Continue Adventure on the original device. The game polls every four seconds on the loss screen. Pass this phone is local play. Checkpoint resumes without a helper.

The relay uses plain HTTP and SQLite. Codes expire after seven days. The server records the target coordinates and accepts one winner, trusting the client to perform the extraction. Recovery via checkpoint leaves any previously shared code orphaned until expiry. Previous missions cannot change the new run. The helper's in-progress rescue is temporary. Their own adventure remains saved.

## Android source
Open Android in Android Studio with Android SDK 35, JDK 17 and Gradle 8.9 available. The project uses Android Gradle Plugin 8.7.3 and does not bundle a Gradle wrapper. The offline activity loads the same bundled game in a WebView. The offline shell supports local pass-and-play and checkpoints. Use the browser build for the Wi-Fi relay. No signed binary is included. Android compilation, system back handling, device permissions and lifecycle require device validation.

## Source
Edit src/state.js for the temporary brand. The launcher label is in Android/app/src/main/AndroidManifest.xml. src/world.js holds chapters and layouts. gameplay.js and trials.js contain interactions and objectives. hunt.js handles survival and pursuit. art.js and render.js build the original procedural artwork. input.js, main.js, sound.js, relay.js and ui.js handle the other game systems. Run python3 build.py to regenerate both HTML copies.

## Verification
Run python3 build.py --test then open Verify.html in a landscape browser. Inspect the console for HOUSE TOTAL and any errors. This automated test uses separate QA storage. Run python3 test_relay.py with port 8787 free for the temporary database and HTTP tests.

The browser suite ran under Qt WebEngine at 844 × 390. It exercises the menu, simulated simultaneous pointer events, movement along calculated routes, inventory, documents, progression, restoration from serialized storage, injury, loss, local rescues and an ending. It uses direct positioning for some interactions and later islands, changes the clock for weather objectives and supplies prerequisite state for the last vault. It does not represent ten uninterrupted human playthroughs. The audio graph was constructed, but actual output and haptics require a physical device. The relay test uses localhost HTTP clients and a real process restart. No two physical phones were tested.

## Remaining production work
The first island uses a custom triangular mesh renderer. Later islands still use the old height-limited raycaster and illustrated sprites. The islands are compact zones. Later chapters share assets, a cabinet puzzle and a rescue template. The cliff and dive are choice-based, the last hunt is a beacon race, and the weather and environmental sound are procedural. Detailed skeletal animation, fully modeled terrain and interiors, recorded acting, advanced spatial mixing, independently adjustable textures and shadows, freeform HUD editing, dedicated boss animation, cloud accounts, public matchmaking, Discord invitations, friend streaks, rank tiers and production anti-cheat remain open. No performance or accessibility certification has been performed.
