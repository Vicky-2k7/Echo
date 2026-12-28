# Echo · Undertow 0.15 playtest results

**28 December 2026** · [Game revision 8ab30f9](https://github.com/Vicky-2k7/Echo/commit/8ab30f9eaf0773fe143624c9ec870e468c2a921b) · [Graphics comparison and implementation register](docs/Rendering.md)

## Android APK

[Android workflow 6](https://github.com/Vicky-2k7/Echo/actions/runs/52208215304) built the debug APK with JDK 17, Gradle 8.9, Android Gradle Plugin 8.7.3 and SDK 35. Android Build Tools verified the v2 signature. The downloadable artifact archive matched its GitHub SHA-256 digest. After extraction, the HTML asset matched the source build byte for byte and the ZIP integrity test passed.

- APK size is 223,603 bytes. SHA-256 is `2e521dae3fcbfebef48a4081b798d49eb7a67ec7cb313ca66a38b1ff91c1b059`.
- Android package is `adventure.meridian`, version 0.15, code 15. The label is **Echo · Undertow**. Minimum API is 26. Use a current WebView. Only Android 15 was exercised.
- This is a development-signed offline build with WebView debugging enabled for testing. The private key is not distributed. A fresh hosted build can have a different signing key. Uninstalling a differently signed copy removes its app-local saves. The browser and APK use different storage.
- The app uses a local document with network loading blocked. Local handoff rescue works without a network. The LAN relay remains a browser-hosted feature.

### Android test coverage

A clean Android 15 x86_64 emulator ran WebView 124 with a 1280 × 720 display and 732 × 412 CSS viewport. The runner installed the APK, observed the menu, selected High and the meter, started a new campaign, skipped the intro, paused and force-stopped the process. It relaunched and resumed the saved campaign and preferences. It entered Pier Nine practice. An Android input swipe on the actual joystick moved the player from y = 21.50 to 20.12. All ten practice scenes were drawn, then the runner confirmed the original campaign still pointed at the first island. Menu choices used the WebView test connection. The swipe went through Android input. This was automated testing, with visual review of the captures.

The emulator selected WebAssembly. A short street reading showed 14 fps and 48.0 ms of draw work at 892 × 502. This is a single early reading during adaptation. The largest observed arena in that run was 14,155,776 bytes. No physical Android GPU or thermal run was available. The emulator did not play all ten missions from start to finish. That route was exercised separately in the browser.

Earlier attempts exposed a missing SDK manager, a launch sequence that could start with a zero-size surface, an emulator rotation disconnect, and a test that rejected a working WebView because its URL was blank. The workflow installs the SDK, defers boot until a usable viewport, stabilizes orientation and verifies the loaded game state directly.

![Android emulator showing menu, opening transition and Pier Nine](docs/android.webp)

## Browser and relay checks

Qt WebEngine 5.15.2 with Chromium 83, Linux offscreen rendering, no hardware GPU. The isolated Verify page passed **835 assertions at 844 × 390** and **836 at 960 × 540**. Counts vary with optional discoveries and encounters. [Console results](Browser-checks.txt) include the actual assertions, short tier samples and offline stereo levels. The synchronous suite exercises the JavaScript fallback before asynchronous WebAssembly compilation resolves.

- A controller started a campaign, walked routes, performed choices, steered nine crossings, reached the return ending, and tested the other ending and saved continuation. It uses accelerated simulation, skips some cinematic and boat frames, and moves directly to some interactions for branch tests. No claim of a blind human playthrough.
- Tests cover camera directions and inversion, controls, pause, body movement, damage, loss, checkpoint recovery, the rescue path, puzzle order, map, alternate search orders, journals and optional passenger records. The rendering pass includes graphics persistence, resolution downshift and recovery, HUD size, Ultra geometry, visible wetness and foliage toggles, debris cleanup, ripples, shelter mesh levels and skiff response.
- A settings test exposed a stale preference reference when replacing the stored state. Saving now writes the active preferences. Scene resizing is scheduled before a draw so the new canvas does not replace the frame with a blank image.
- Offline Web Audio sampling passed left/right direction, attenuation and levels for the bell and well cry. This measures signal routing. Headphone and loudspeaker perception remains untested.
- `python3 test_relay.py` passed HTTP serving, persistence, coordinate handling, invalid results, concurrent credit and offline polling. No separate physical devices or hosted multiplayer server participated.
- The runtime shelter export and the earlier explorer GLB imported in Godot 4.8. Both GLSL programs compiled and linked through Mesa GLES on llvmpipe. See the renderer report for the scope of each technique.

### WebGL test

[Chrome scene checks](https://github.com/Vicky-2k7/Echo/actions/runs/52245090536) passed on headless Chrome using ANGLE and SwiftShader. The test drew all ten scenes on High, captured each canvas, switched through four presets, confirmed instanced rain and a complete reflection target on Pier Nine, and checked the difference between wet and dry frames. No GL errors were reported. SwiftShader executes the WebGL path on a CPU. This verifies the path separately from the Android WebAssembly fallback.

![WebGL in Pier Nine with wet surfaces disabled above and enabled below](docs/webgl.webp)

## Measured High performance

These are virtual-machine observations. A 30 FPS budget is 33.3 ms including presentation. The game still misses this budget in some scenes.

### Moving through Pier Nine with the live frame loop

Two separate 18-second runs used the 844 × 390 viewport, High, a 30 FPS cap and first-person view. The driver set a repeating forward/back input and gently swept yaw. The game handled movement, collisions, AI, camera, HUD, drawing and its normal frame scheduler. The first six seconds were excluded for scene creation and adaptation. Frame intervals were measured at successive render starts. This is a comparison of the complete settings, including adaptive resolution.

| Version | Frames sampled | Average FPS | Median interval | 95th percentile | Internal sizes |
| --- | ---: | ---: | ---: | ---: | --- |
| 0.14 | 150 | 12.43 | 76.83 ms | 105.27 ms | 844 × 390 |
| 0.15 | 332 | 27.44 | 34.27 ms | 49.34 ms | 616 × 285 and 540 × 250 |

The browser exposed coarse JS heap buckets of 17.1 MB and 44.7 MB respectively in these windows. This increase deserves monitoring. The buckets are not total process or GPU memory and cannot establish leak behavior. Software acceleration trades memory for execution speed. The controller varies the pixel count to preserve responsiveness. Disable Adaptive resolution for a fixed image.

### Fixed-resolution comparison

Same viewport, High, 844 × 390 internally for both versions, telemetry off. A repeatable controller entered each chapter at time 35 and seed 57, used forward = 0.66 and added 0.005 radians per frame. Six warm frames preceded 20 measured simulation and drawing calls per scene at a 1/30 second simulation step. The HUD ran every third call. These costs exclude display waiting. They are not FPS. [Raw frame samples](docs/frame-samples.json) include elapsed costs, coarse heap readings and travel.

| Area | 0.14 median ms | 0.15 median ms | Reduction | 0.15 worst ms |
| --- | ---: | ---: | ---: | ---: |
| Forgotten Island | 53.4 | 33.4 | 37% | 81.4 |
| Whispering Forest | 45.6 | 39.3 | 14% | 62.3 |
| Pier Nine | 45.5 | 29.2 | 36% | 39.2 |
| Cursed Village | 40.5 | 28.9 | 29% | 51.4 |
| Hollow Mountains | 47.1 | 30.7 | 35% | 37.3 |
| Treasure Island | 34.5 | 26.2 | 24% | 40.3 |

The biggest remaining concerns are room creation hitches, performance variance, memory on older phones, thermal stability and visual consistency on real GPUs. The before/after video uses 12 captured frames per second of fixed-step simulation. It is silent and illustrates the appearance of the game. It is not a real-time speed test.
