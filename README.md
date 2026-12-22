# Echo · Undertow 0.11 — Pier Nine

Open Undertow.html in landscape. Choose **Pier Nine · Practice** to play Level 3 on its own. The practice checkpoint lasts until you leave and has no effect on campaign saves or achievements. Use **New Game** for the story, rescues and the ferry to the next island.

## Pier Nine

Read the evacuation notice at the entrance. Look for the pharmacy cross, the ambulance and the blue port sign. Search in any order. Inspect the clues before choosing a compartment. Use Pause → Journal for the remaining leads. Crouch and turn off the lamp to sneak. Sprinting can attract a pack. A zombie winds up before biting. Step away or use Pulse. Once all three keys are yours, use the north gate and sprint through to the skiff before the alarm draws the dead.

Pier Nine replaces the chapel route in Level 3. A previous lens discovery carries over as one key. Releasing the old brass key counts as two, and a completed crossing stays open. Old checkpoints inside this level may move to the street entrance.

## Controls and sound

Drag the right side to move the scene with your finger. Mouse users can drag anywhere outside the joystick and buttons. Reverse either drag axis independently in Settings. The first island supports a follow camera. Pier Nine is first person. The skiff uses Ahead, Slow and the steering arrows. Escape at the dock leaves your key intact until landing.

The Warden has a high cry with a delayed second voice. Street zombies have a low rasp. Mild horror softens the Warden cue. The boat wake scales with speed. Sound is synthesized or included in the project. The street and bungalow use original procedural 3D meshes. The other islands use the earlier raycaster.

## Building

Run `python build.py --test` to rebuild the browser game, Android asset and isolated verification page. The explorer mesh in assets is a static editable reference. The game animates its own procedural mesh.

## Start playing
Open Undertow.html in a browser with JavaScript enabled. Turn the phone sideways. Some file previews block scripts or storage. For more reliable saves use the Wi-Fi instructions below. Tap the opening screen to enable sound. Use the same browser, address and port when you return. Local saves do not sync between phones.

Start a new game. Tap the introduction to skip. Move with the left stick, push up to sprint and drag the right half to look. Look at objects from about a step away and use the action button. Low crouches and can help avoid the Warden. Pulse buys a few seconds. Jump glowing red holes. The two meters show health and stamina. Open Bag for treatment or batteries. Tap the map to put it away. Pause opens notes and manual saving. Rest in the tent to recover and change your checkpoint.

## First crossing • spoilers
Go north from the dock. Read the diary in the east study. Take the brass latch from the east study and approach the west door from the central corridor. A side entrance also leads to the west wing. Use the bells in Sun, Gull, Moon order. The cabinet contains a key. Return south to the skiff. The attic has a chart and the cellar has a storm drain. You can spare a bandage for Nell on the northeast beach or walk away. Supplies are finite. Camp restores health and stamina.

## Rescue on a trusted private Wi-Fi network
Extract the entire folder on a Windows PC with Python 3.10 or later. Run Play.cmd. On other systems set BEACON_BIND to the host's LAN address and run python3 relay.py. Keep the host running. On both phones open http://HOST:8787/ replacing HOST with the host's private Wi-Fi IPv4 address. Avoid guest networks that isolate devices. The Windows launcher binds all interfaces. Do not expose it to the public internet.

After an actual loss tap Call friend. Share the code privately. The helper picks Rescue a friend at the main menu. Find a bandage on the west beach (at Pier Nine look east of the entrance), locate the person in the named sector or room, stabilize them and carry them back to the skiff. The explorer may close the game after receiving the code. Return via Continue Adventure on the original device. The game polls every four seconds on the loss screen. Pass this phone is local play. Checkpoint resumes without a helper.

The relay uses plain HTTP and SQLite. Codes expire after seven days. The server records the target coordinates and accepts one winner, trusting the client to perform the extraction. Recovery via checkpoint leaves any previously shared code orphaned until expiry. Previous missions cannot change the new run. The helper's in-progress rescue is temporary. Their own adventure remains saved.

## Android source
Open Android in Android Studio with Android SDK 35, JDK 17 and Gradle 8.9 available. The project uses Android Gradle Plugin 8.7.3 and does not bundle a Gradle wrapper. The offline activity loads the same bundled game in a WebView. The offline shell supports local pass-and-play and checkpoints. Use the browser build for the Wi-Fi relay. No signed binary is included. Android compilation, system back handling, device permissions and lifecycle require device validation.

## Source
Edit src/state.js for the temporary brand. The launcher label is in Android/app/src/main/AndroidManifest.xml. src/world.js holds chapters and layouts. gameplay.js and trials.js contain interactions and objectives. hunt.js handles survival and pursuit. art.js and render.js build the original procedural artwork. input.js, main.js, sound.js, relay.js and ui.js handle the other game systems. Run python3 build.py to regenerate both HTML copies.

## Verification

Open Verify.html in a landscape browser. The last console line should include CAMPAIGN TOTAL. Check for any FAILED messages. Browser-checks.txt records the checks run under Qt WebEngine at 844 × 390 with software rendering. The campaign check starts a fresh adventure, walks calculated routes through the first three islands, drives the skiff and arrives in Level 4. It drives the game programmatically. Separate checks simulate touch events and supply state or positions for isolated scenarios. Run `python test_relay.py` for local relay checks.

Physical device speed, haptics, speaker output and Android packaging still need device testing. The scenes use stylized graphics and procedural animation. The included preview, if distributed separately, uses staged game cameras and offline audio rendering.
