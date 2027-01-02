# ECHO · Android 0.18 preview 15

[Android preview releases](https://github.com/Vicky-2k7/Echo/releases)

## A reproducible playtest

```mermaid
flowchart TD
  A["Touch controls"] --> B["Godot scene"] --> C["Practice or campaign"] --> D["Save boundary"]
```

For a reproducible smoke check use the 0.18 preview 15 build listed below. Open Island practice, enter Forgotten Island, adjust camera sensitivity, then cycle to the next island. Return to the campaign and check that practice did not advance it.

The bundled preview can be explored without hosting rescue services. Multiplayer rescue needs a separate trusted HTTPS server. The Android emulator frames below document specific builds only.


[Get Echo-native.apk](https://github.com/Vicky-2k7/Echo/releases/download/v0.18-preview.15/Echo-native.apk) · [SHA-256](https://github.com/Vicky-2k7/Echo/releases/download/v0.18-preview.15/SHA256SUMS) · [Build evidence](https://github.com/Vicky-2k7/Echo/actions/runs/52325532594) · [Acceptance gaps](docs/Native-audit.md)

Install **Echo 0.18** alongside 0.17 on Android 8 or later, arm64-v8a or x86_64. This debug-signed playtest uses its own app ID and starts with a fresh save. Keep the earlier app installed to keep its progress. This build targets Android first.

Choose **New voyage** for Iri's story. Tap to skip the arrival. Drag on the left to move, push to the outer ring to sprint, drag on the right to look and use the large **Use** button at a clue. **Low** crouches. Tap the map again to return. Steer left or right at sea to follow the beacon.

For a quick test choose **Island practice** and pick a destination. Pause → Next island cycles through the ten starting areas. Practice saves nothing to your campaign. Pause → Settings → Touch layout and camera adjusts reach, size, handedness, view angle, gyro and vibration. Sensitivity, navigation and graphics are on the first settings screen.

The native Godot project is in Native/ and Gradle packaging is in NativeAndroid/. See .github/workflows/native.yml for the export, asset checks, signing verification, emulator setup and publication commands. Rescue network requires a trusted server running rescue_server.py behind HTTPS. Public matchmaking and final visual acceptance are still open.

[Android street frame](https://github.com/Vicky-2k7/Echo/releases/download/v0.18-preview.15/practice-2.png) · [Forest](https://github.com/Vicky-2k7/Echo/releases/download/v0.18-preview.15/practice-1.png) · [Settings](https://github.com/Vicky-2k7/Echo/releases/download/v0.18-preview.15/settings.png) · [Before the street label fix](https://github.com/Vicky-2k7/Echo/releases/download/v0.18-preview.14/practice-2.png)

![Forgotten Island Android emulator](https://github.com/Vicky-2k7/Echo/releases/download/v0.18-preview.15/island.png)

Android 15 software emulator samples ranged from 4.1 to 9.0 game updates per second. No physical GPU test was performed. The performance and visual targets are still open.

## Archived 0.17 instructions

# ECHO · 0.17 native playtest

[Android APK](https://github.com/Vicky-2k7/Echo/releases/download/v0.17-preview.12/Echo-native.apk) · [Checksums](https://github.com/Vicky-2k7/Echo/releases/download/v0.17-preview.12/SHA256SUMS) · [Android CI](https://github.com/Vicky-2k7/Echo/actions/runs/52318901999) · [Known gaps](docs/Native-audit.md)

Install **Echo 0.17** beside Echo Native 0.16. These debug builds have separate package IDs, profiles and local saves. The new app starts a fresh campaign. Keep the previous app installed to retain its progress. The Android package includes arm64-v8a and x86_64. Android 15 x86_64 was tested in an emulator.

![First island on Android](https://github.com/Vicky-2k7/Echo/releases/download/v0.17-preview.12/island.png)

### Things to try

- Open Pause and switch between first person and third person. The explorer and pursuers now use a 13-joint procedural rig.
- Search the bungalow for the cellar stairs and attic ladder. A hidden record on each subsequent island reveals a second mystery. Some open underground rooms. Others respond to your stance, the lantern or the storm.
- At Pier Nine, listen for nearby pursuers. Move quickly after collecting keys. At sea, use left and right to keep the skiff aimed at the beacon.
- For a private rescue test, start rescue_server.py, expose /rescue and /invite behind your own rate-limited HTTPS proxy and connect both clients to the same trusted URL. Copy the invitation after a loss and send it manually. The helper can paste the link in the code field. Reconnect through Rescue network after returning to the main menu. No shared public server or Discord bot is bundled.

### Current build scope

This development preview uses procedural character motion, tiled surface detail and generated sound effects. It does not provide photorealistic assets, competitive anti-cheat or production network infrastructure. The v0.16 material below is retained for reference.

## Previous native playtest



[Download Echo-native.apk](https://github.com/Vicky-2k7/Echo/releases/download/v0.16-preview.11/Echo-native.apk) · [Release and checksums](https://github.com/Vicky-2k7/Echo/releases/tag/v0.16-preview.11) · [Android test run](https://github.com/Vicky-2k7/Echo/actions/runs/52253040859)

**0.16 preview 11** uses Godot 4.4.1 as an Android library with Gradle. Install the debug-signed APK on a 64-bit ARM device or x86_64 emulator. Android 8 or newer is configured. Only the Android 15 emulator was exercised. If upgrading from another differently signed native preview, preserve any saves before uninstalling.

![Emulator capture of the first island](https://github.com/Vicky-2k7/Echo/releases/download/v0.16-preview.11/island.png)

The [native Android workflow](https://github.com/Vicky-2k7/Echo/actions/workflows/native.yml) builds the Godot port. Check [prereleases](https://github.com/Vicky-2k7/Echo/releases) for successful builds. Read the [coverage and known gaps](docs/Native-audit.md) before testing. The native project has separate saves and a separate package, adventure.meridian.nativegame. A fresh CI signing key may require uninstalling an earlier native preview and losing that preview’s saves.

Open Native/project.godot in Godot 4.4.1 or use Godot 4.8 locally. Import resources before running scripts. Use the left stick to move, drag right to look, tap Use at the gold marker and steer toward the beacon at sea. On desktop use WASD, Shift, mouse, E, F, M, C, H, Space and Escape. The menu opens the rescue network. Start rescue_server.py with Python 3 and put a rate-limited HTTPS proxy in front of localhost port 8787 for a private test. Connect both players to the same address. A downed player can share a code. A helper visits camp, finds the survivor and returns to the landing. Keep this experimental service private. Native profile credentials are stored locally. Changing servers resets the profile connection.

Run from the repository root in an isolated test environment.

```sh
godot --headless --path Native --import
godot --headless --path Native -s check.gd
python3 -m unittest test_rescue
python3 test_relay.py
# With rescue_server.py running on loopback
godot --headless --path Native -s netcheck.gd
```

## Preserved browser and WebView edition

# Echo · Undertow 0.15

A mobile-first, single-player survival adventure across ten islands. Start with Iri’s map, trace a vanished village and decide what to do with the treasure. Optional rescue missions use a second player on the same device or a private network.

## Android playtest

Install **Echo-0.15.apk** on Android 8 or newer with a current WebView. Run **Echo · Undertow** in landscape. Start with **Settings → Graphics → High**, **Frame cap → 30**, **Adaptive resolution** on and **Show FPS and render cost** on. Open **Pier Nine · Practice** to test a busy street without replacing your campaign. If the phone heats up or remains slow, turn off wet surfaces or choose Medium. Ultra is intended for desktop experiments.

The FPS meter shows recent draw frequency, CPU-side frame cost, scene pixel dimensions and the selected renderer. The render cost cannot measure GPU completion. The scene pixel count may change while the touch interface and reading surface stay independent. Extra foliage, wet surfaces, light shafts and shadow range can be adjusted individually. Low has limited shadows and effects.

[Android build and emulator test](https://github.com/Vicky-2k7/Echo/actions/runs/52208215304) · [Gameplay and timing report](QA.md) · [Before/after frames and technique register](docs/Rendering.md) · [Original graphics brief](docs/Graphics-brief.md)

The APK is signed for development and runs offline. A new debug signing key may prevent installing over a previous test build. Removing an installation deletes its local saves. See QA for the tested binary hash and exact coverage.

## Reading the trail

**Guided** is the default. Green arrows follow a walkable route. A turn cue appears when the route leaves the screen. A yellow diamond marks a required interaction, a blue question mark marks an optional lead, and a red warning triangle marks a pit, debris or a locked route. The path accounts for walls and furniture. Enemies can still cross it.

Open **Map** for the local parchment. The dark arrow is your heading. **E** marks an entrance or exit, **C** marks a checkpoint, the crescent marks a place to rest and a plus marks supplies. Tap another available marker to track it. An optional trail turns blue. Tap **Main** or the mission marker to switch back. Tap blank paper or press Escape to close. **All islands** turns the chart over. A tick records a rubbing and a star records a passenger discovery.

**Pause → Settings → Navigation** changes the assistance level during a voyage. **Immersive** retains a destination marker with fewer hints. **Explorer** keeps the objective and nearby actions, with no painted route or off-screen cues.

### Pier Nine

Find three keys in any order. On the map, RX is the pharmacy, MED is the ambulance and PORT is the port office. A search slip gives a clue before you commit to a hiding place. A mistake leaves the clue available. Each success adds the named key to the bag, saves the slip and updates the count. At 3/3 inspect the striped north gate. After the alarm, follow the route through the gate to the skiff.

### The missing passenger

Each island hides a different loose document. Its location can change on a new voyage. Use **Lamp** on the carving beneath it. Read the rubbing and look for the matching shape on the shore. Some marks lead down into a room. Others require the right light, posture or storm conditions. Return by the ladder whenever you want. The first island has its own route through the north cellar wall.

Reading suspends play. Scroll inside the page, then use its top-left arrow or Escape to resume. **Bag → Journal** reopens discoveries and tracks passenger records. Ten passenger records add an epilogue to either ending. You can finish the main story without them. Find optional leads before sailing if you want them in the same campaign. Chapter replay is separate.

Scares vary with isolation, visibility, shelter, revisits and earlier choices. Watch what happens when a place becomes quiet. The event system only controls scenery and sound. It cannot move a required object or damage the player. The islands’ actual hunters and traps still can.

## Start a voyage

Open **Undertow.html** in a JavaScript-enabled browser, turn the screen sideways and tap the opening sequence to enable sound. The game and its audio are embedded in the file. A file preview that blocks scripts will not run the game.

- **New Game** opens the field guide. Scroll down to **Begin adventure**. Replacing an existing campaign requires confirmation.
- **Village · Practice** starts Level 4 directly. **Pier Nine · Practice** starts Level 3. **Replay chapter** revisits a shore unlocked by the current campaign. These runs keep progression, inventory and awards separate. Leaving practice discards that run.
- **Continue Adventure** uses browser storage. Stay on the same device, browser and origin. File storage may be isolated by filename or blocked by private browsing. The private relay below offers a consistent browser address.
- **Pause → Journal** shows the next lead and the clues you have already read. Open **Map** for the local route, then **All islands** for voyage order. **Bag** contains consumable supplies.
- **Pause → Save** records the current position. The game also saves periodically, at checkpoints and on important discoveries. **Restart island** resets local objectives and restores the bag from arrival. It keeps earlier chapters. A loss offers checkpoint recovery with discoveries intact.

## Controls

| Action | Phone or tablet | Desktop |
| --- | --- | --- |
| Move | Left stick, push forward to sprint | WASD |
| Look | Swipe the right side | Drag the scene, or press L to toggle mouse capture where supported |
| Use, search, take, read | Face the object and tap the contextual button | E or the action button |
| Jump, crouch | Jump, Low | Space, C |
| Light, stun | Lamp, Pulse | F, Q |
| Map, inventory, pause | Map, Bag, II | M, B, P |
| Close a record | Arrow on the paper | Escape or click Return |
| Skiff | Hold Ahead and steer. Brake near the gold lights | W/A/S/D or arrows |

Right and up look right and up. In Settings, mouse speed and swipe speed are independent. Both inversion options default to off. For a closer view on Forgotten Island disable **Bungalow follow camera**. The other chapters use first person. Use Low graphics on slower hardware. Change the frame cap, field of view, handedness, button positions, volume, camera bob and horror intensity in Settings. Lightning flashes are optional.

## The crossing

A dark pit with a rusty rim is a real drop. Walk around it or jump clear. Shards and wire can cause bleeding. Clear them first, or use a bandage in the bag. Use Pulse to stun a nearby threat. At camp you can rest, recharge and set a checkpoint.

| Level | Shore | What to investigate |
| --- | --- | --- |
| 1 | Forgotten Island | Find Iri’s east study diary, repair the west lock and recover the boat key. The attic, cellar and Nell are optional. |
| 2 | Whispering Forest | Follow the log to the glowing white tree. Crouch, use the roots and take the revealed key at that same spot. |
| 3 | Pier Nine | Search the pharmacy, ambulance and port office in any order. Open the north gate and outrun the alarm. |
| 4 | Cursed Village | Read the red house diary. Compare the baker’s and weaver’s accounts with two inscriptions. Use the oil lantern at both stones. The temple and well hold the rest. |
| 5 | Hollow Mountains | Take the rope to the central cliff. Rest to regain 30 stamina and follow the glass echoes. Running wakes the Listener. |
| 6 | Lost Expedition | Repair and tune a field receiver, then track the rising signal. Stay out of the drone’s sight. |
| 7 | Island of Shadows | Time an exposure and carry the glass back to the red darkroom. Keep the lamp off and crouch on the return. |
| 8 | Ancient Ruins | Redirect a beam with two mirrors. The Surveyor sweeps the crossing. |
| 9 | Forbidden Island | Ground the cables and connect the mast when the charge is low. Use the canopies for shelter. |
| 10 | Treasure Island | Align the nine bearings, outrun the Archivist and ignite the fires. Your decision at the chest and any survivors you helped shape the epilogue. |

At each unlocked departure choose the next island or **Escape** to stay. Steer around red reef lights. Slow between the two gold lights. If you leave during a crossing your save stays on the departure shore. There is no hunger or thirst system.

## Optional rescue

The standalone file and Android shell support local pass-and-play. After a loss select **Pass this phone**. The helper finds medical supplies, reaches the stranded explorer, stabilizes them and escorts them back to the skiff. A checkpoint is always available for solo recovery.

For a private network session, extract the project and run **Play.cmd** on Windows with Python 3.10 or newer. On other systems set the BEACON_BIND environment variable to the host’s private LAN address and run `python3 relay.py` from the project folder. The relay listens on port 8787. Both players must open the same host address in their browsers. Use **Call friend** after a loss and share the code privately. The helper selects **Rescue a friend**. The original player can reopen Continue Adventure while the code is active.

Use a trusted private network. The Windows launcher binds all interfaces. The relay uses HTTP and SQLite, accepts one winner and trusts the game client to complete the mission. Codes expire after seven days. The server is for private playtests. Keep it off the public internet. There is no matchmaking or hosted multiplayer service.

## Platforms and source

The shipped runtime is HTML, JavaScript, Canvas, WebGL and Web Audio. WebGL is preferred. A software rasterizer is included, with a lighter forest on Low. The browser game and the Android WebView share identical HTML. Android source targets SDK 35 with minimum API 26, JDK 17, Gradle 8.9 and Android Gradle Plugin 8.7.3. Open **Android** in Android Studio with these installed. The source tree excludes binaries of the app, private keys and the Gradle wrapper. Build locally with `gradle -p Android :app:assembleDebug` after running the Python builder. The Android workflow also publishes a short-lived APK artifact after validating the signature and embedded bundle. The offline WebView disables network loads.

Edit **src** and run `python3 build.py --test` from the project folder. It regenerates both copies of Undertow.html and the isolated Verify.html page. Keep all three generated files in sync.

| System | Source |
| --- | --- |
| Brand, saved state, campaign and islands | state.js, world.js, islands.js, chapters.js, trials.js |
| Input, survival, rescue and enemies | input.js, gameplay.js, hunt.js, injury.js, relay.js, street.js, depths.js, warden.js, night.js |
| Rendering, menus, boat and sound | engine.js, raster.c, pacing.js, climate.js, render.js, art.js, urban.js, archipelago.js, main.js, ui.js, sea.js, sound.js |
| Local routes, field records, effects and event timing | trail.js, mystery.js, undertide.js |
| Testing and hosting | verify.js, test_relay.py, relay.py |

The optional software accelerator is included in **assets/raster.wasm**. The portable C source, Clang build and independent WebGL and emulator checks live in **src/raster.c**, **tools** and **.github/workflows**. See the renderer report for regeneration instructions.

## Asset credits

The new **assets/Bivouac.glb** was built with the original Blender script in **tools/camp.py** and compiled into the standalone HTML with **tools/mesh.py**. No third-party reference video, music or asset library is embedded.

The new paper artwork, seals, chambers and event effects are generated by the game code. The environment geometry, materials, creature rigs, sky, water effects and particles are built in the project. **assets/Explorer.glb** is the existing static reference exported from the explorer geometry. The runtime animates the procedural model. Sounds are synthesized with Web Audio except for the inherited **audio/ouch.wav** injury cue and **audio/Mourner.mulaw.b64**, an original nonverbal creature effect generated with OpenAI Sound for this project and converted to mono 16 kHz G.711 µ-law. No music or third-party game assets were added. The injury cue matches the earlier Echo and Dusk files byte for byte. The Dusk project notes identify it as a synthetic reaction.

## Verification

Open **Verify.html** in landscape and inspect the browser console. This separate build uses an isolated save slot. Wait for **AUDIO TOTAL** and check for any FAILED messages. Run `python3 test_relay.py` for the relay tests. See [QA.md](QA.md) for results, the limits of the test setup and remaining release work. [Browser-checks.txt](Browser-checks.txt) lists the checks from the browser run.
