# Echo 0.15 · Rendering field notes

## What changed

The playable source at the start of this pass was [0.14](https://github.com/Vicky-2k7/Echo/commit/2ed27e2468f135dccf0ba64bdcefb2d6a3560363). It used a JavaScript triangle renderer, WebGL, Canvas 2D, Web Audio and a Java Android shell. It already had ten chapters, two endings, nine boat crossings, cameras, the trail, mysteries, a journal, checkpoints and a rescue relay. Development continues on that runtime. There is no Godot game project to migrate. The existing GLB and the new shelter both imported in an isolated Godot 4.8 headless import test. That test says nothing about game rendering in Godot.

This pass concentrated on sustained movement and readability. A mobile High preset can now give up pixels under load and recover them with headroom. It keeps the HUD and paper resolution separate. Nothing about a clue, enemy, puzzle, input direction, safe route or save depends on an optional graphics extension. Ultra is an experimental higher ceiling for desktops. No claim of photorealism, 60 FPS, or physical phone performance is made.

The supplied [brief](Graphics-brief.md) listed five references. Three videos were accessible. Their terrain and atmospheric layers, road lighting and rainfall informed these changes. Neither the reference scenes nor their audio are distributed. The list below addresses the consolidated techniques in the brief, including incomplete ones.

## Matched in-game captures

Left is 0.14 and right is 0.15. Both used High at 844 × 390, fixed resolution, the same seed, camera and time, first person, and the software renderer. The new renderer used WebAssembly. Captures use the game canvas before the DOM controls. Each row can be opened at full size. These are comparisons of appearance, independent of the live speed measurements in [QA](../QA.md).

![First five arrivals](pairs-1.webp)

![Last five arrivals](pairs-2.webp)

![Bungalow, night, village and boat](pairs-3.webp)

The following frames include controls. They show the village undercroft, fire at Pier Nine, the cleared gate, the diary, the darkroom path and the storm approach. Poses and mission flags were staged to inspect specific conditions. The gate interaction ran through the normal Use action.

![Exploration and control checks](scenes.webp)

The separate [WebGL run](https://github.com/Vicky-2k7/Echo/actions/runs/52245090536) exercised all ten views through Chrome ANGLE and SwiftShader, including instancing and the reflection target. See the [paired WebGL frames](webgl.webp) for the dry and wet street. On the [Android emulator](android.webp), the app selected the WebAssembly fallback. No physical GPU benchmark is implied.

## Island review

| Chapter | Observable work in the shared scene | Still visible |
| --- | --- | --- |
| Forgotten Island | Weathered wood, beach undergrowth, cloud layer, a cooler night and warmer light cones | The architectural shell, face and hand rig remain stylized. |
| Whispering Forest | Split boughs, displaced stone gullies, moss caps and broad leaves | Close crowns still show triangular edges. Low retains the original lightweight forest renderer. |
| Pier Nine | Fracture lines, drains, lamp and fire reflections, rain and a chain burst on unlocking | No deformable vehicle wrecks or physical building collapse. |
| Cursed Village | Cloud silhouettes, grove detail, damp paths and a retimed well reveal | House footprints, the well apparition and story remain authored. |
| Hollow Mountains | Broken rock strata, snow by slope, camp shelter and quartz chips | The cliff ascent still uses the original handhold action. |
| Lost Expedition | Camp roll, rain fly, pegs, hurricane lamp, ridged skyline and ochre plants | Radios and field tents retain the previous interaction layout. |
| Island of Shadows | Dark evergreen canopy, cold ground cover, haze and flashlight material variation | The photographic encounter remains scripted by player state. |
| Ancient Ruins | Weathered stone, cracked skyline and light shafts near the sun | Solar mirror puzzles trace authored paths. |
| Forbidden Island | Wet channels, exposed planks, ripples, rain and reflected surfaces | Wading uses the original collision and stamina model. |
| Treasure Island | Bronze pipes against layered clouds, ragged rock silhouettes and a retimed archive shot | Vault, bearings and alternate choices retain their 0.14 design. |

## Renderer and asset path

The offline builder reads the local Blender export. Run `blender -b -t 1 -P tools/camp.py` to rebuild it. Keep the GLB under version control. The source contains both detailed and distant meshes, UVs, normals and metal/roughness materials. `tools/mesh.py` extracts indexed triangle positions, base colors and the lantern gain into the game bundle. Runtime contact geometry remains the same. The current renderer deliberately does not import Blender's full material graphs or vertex normals. Its material variation uses world coordinates.

`src/engine.js` bins geometry into spatial cells, checks their height and radius against the view and combines contiguous GPU draw ranges. A growable upload buffer holds moving geometry. Shadows and the lamp field update at scene changes. A render-target resize defers clearing until the next draw. WebGL gets a reduced reflected view on wet streets and storm channels with available headroom. The render graph draws opaque geometry, optional rain and glow, then navigation. Low and Medium keep the same objectives.

On a software renderer, High and Ultra asynchronously load a self-contained scalar WebAssembly module compiled from `src/raster.c`. Run `sh tools/compile.sh` with Clang and wasm-ld, or obtain it from [the compiler run](https://github.com/Vicky-2k7/Echo/actions/runs/52207134734). Then run `python3 build.py --test`. The module has no imports. A reusable memory arena holds the current scene, contacts, depth and color output. The checked allocation path rejects requests over 48 MiB, plus up to four growth pages of slack. It only shades the foremost sample once. Compilation failure, a memory limit or a missing extension falls back to the JavaScript implementation. The WASM module is never a download at play time.

## Technique register

File names below refer to `src/` unless a path is included. **Both** means WebGL and software, including WebAssembly on High and Ultra. **All** includes Low, except the original Low forest renderer where a mesh is required. A picture verifies the visible outcome in its stated backend. It cannot establish the rendering algorithm or imply hardware approval. Costs describe the work involved. Timings in QA cover the combined scene, with no per-effect GPU timer available.

| # | Technique and source | Status, backend and presets | Evidence, fallback and cost |
| --- | --- | --- | --- |
| 1 | Blender assets · tools/camp.py, tools/mesh.py, assets/Bivouac.glb | Verified shelter import and two mesh levels, both, all | Chapters 4–10. A distant mesh reduces triangles. No scan or high-poly bake. |
| 2 | Procedural modeling · engine.js, archipelago.js, climate.js | Verified, both, all | Terrain, rock, timber, camp and ruins. Cost at room build. |
| 3 | PBR · engine.js | Partial, WebGL Medium and up | Wet ground uses Fresnel, roughness and a GGX highlight. Software uses diffuse and sheen. No universal physically based material library. |
| 4 | Texture mapping · climate.js, engine.js | Verified world-space tile mapping, both | Grain and cavity variation on walls and paths. UV attributes from the shelter export are not sampled. |
| 5 | Normal mapping · climate.js, engine.js | Partial, WebGL Medium and up | Procedural signed slope map perturbs the wet ground normal. One tile sample, no authored tangent-space bake. Software approximates with gain. |
| 6 | Displacement · climate.js, archipelago.js | Verified mesh displacement, both, all | Chapter 5 rocks. Geometry generated on entry, no tessellation shader. |
| 7 | Ridged terrain · climate.js | Verified, both, all | Five scales of ridged value noise on visible rock and horizon rings. Playable ground largely stays level. |
| 8 | Slope masks · climate.js | Verified, both, all | Rock cap material selected from rise over run. No continuous biomes. |
| 9 | Foliage · climate.js, archipelago.js | Verified, both, Medium and up for extra plants | Switchable leaves, undergrowth and conifers in 2, 4, 6, 7. Extra triangles scale per tier. |
| 10 | Modular architecture · engine.js, urban.js, archipelago.js | Existing and extended, both, all | Bungalow, village cottages, street drains and repairs. Static geometry. |
| 11 | Instancing · climate.js, engine.js | Partial, WebGL High and Ultra with ANGLE instancing | One instanced ribbon strip per rain batch. Repeated buildings and vegetation are statically batched rather than GPU-instanced. |
| 12 | Shadows · engine.js, raster.c | Verified static depth atlas, both | 1024², adjustable range, four depth comparisons on High and Ultra. Software Low omits sun shadows. Actor contact shading is approximate. |
| 13 | Image-based lighting | Pending | No HDR sky convolution or cubemap probes. Wet surfaces use analytic sky fill or a reduced reflected view. |
| 14 | Global illumination · engine.js | Approximation, both | Three height slices of local radiance on GPU. Software uses direct local falloff. No light transport or bounced ray tracing. |
| 15 | Screen-space reflection · engine.js, raster.c | Approximation, software High and Ultra | Visible rows above wet paving remapped through the horizon with ripple offsets. See chapter 3. No screen-space ray intersection search. |
| 16 | Planar reflections · engine.js | WebGL High in 3 and 9, Ultra elsewhere when wet | One reduced reflected camera pass at 29% or 50% width. Disabled at low adaptive scale or if the framebuffer fails. No indoor water mirror pass. |
| 17 | Ocean spectrum · climate.js, sea.js | Verified directional approximation, both, all | Crossing capture. Combined directional waves, slope highlights and wake. A CPU pixel grid scales from 168 to 568 columns. No ocean FFT. |
| 18 | Ray-marched vapor | Pending | The fire uses smoke sprites and projected particles. No 3D ray integration. |
| 19 | Volumetric clouds · climate.js | Approximation, both, Medium and up | A cached five-octave 512 × 150 drifting sky layer. No view through a volume. |
| 20 | Volumetric lighting · engine.js, archipelago.js | Approximation, both | Distance haze, local gradients and shafts. No froxel grid or volumetric shadows. |
| 21 | God rays · climate.js | Verified stylized shafts, both, Medium and up | Optional additive fan toward the projected sun, visible in 8. No depth-based occlusion tracing. |
| 22 | GPU particle simulation · climate.js | WebGL High and Ultra, extension required | Clock and seeded world positions move up to 1,536 rain ribbons with depth testing. Other cases use batched Canvas streaks. No particle collision simulation. |
| 23 | Emission and bloom · engine.js, urban.js | Verified approximation, both | Fires and lit glass use brightness multipliers and local glows. No HDR bloom chain. |
| 24 | Anamorphic optics | Pending | No physical lens simulation or streak filter. |
| 25 | Color grading · engine.js, render.js | Verified art direction, both | Per-island ambient tones, warm/cold shading and edge shading. No calibrated LUT or HDR pipeline. |
| 26 | Destruction · climate.js, street.js, injury.js, chapters.js | Verified bounded fragments, both | Gate, glass and quartz impacts use gravity, bounce and expiry. No load-bearing fracture. Maximum 36 cosmetic fragments. |
| 27 | Suspension · sea.js, climate.js | Verified boat response, both | Damped vertical motion and roll sample the moving surface. No drivable wheeled vehicle. |
| 28 | Environmental agents · street.js, warden.js, night.js | Existing individual navigation verified | Live enemy tests and chase routes. No traffic network. Routing and alert logic stay separate from rendering. |
| 29 | Fluids · sea.js, climate.js | Approximation, both | Wake, hull response and six bounded foot ripples. No flow solver. |
| 30 | Motion blur | Pending | Avoided full-screen blur over touch guidance. No velocity buffer. |
| 31 | Time ramping · chapters.js | Verified cinematic timing, both | Nonlinear progress for the well, exit and archive shots. Gameplay time and hit windows stay unchanged. |

| Supporting requirement | Result and limit |
| --- | --- |
| Weather and wetness | Rain history samples game time, recent squalls and island overrides. Street and storm channels stay wet. Visibility, sky, rain, reflections and distant sound share game state. No local drainage model. |
| Audio | Existing stereo attenuation, Web Audio panning, room delays, horn, bell, breathing and wake retained. Offline signal levels tested. Phone speaker balance remains unmeasured. |
| IK and contacts | Existing two-segment knee bend, planted stride, crouch, reach and limp retained. Fragments and ripples respond to actions. No terrain-aware full-body IK. |
| Streaming | One island or hidden room is generated at a time. Culling works on active cells, the acceleration module compiles asynchronously. No continuous world streaming. Room build stalls are still measurable. |
| Hardware | Cap, frame time, resolution and renderer are available on the HUD. Memory and timing limits are recorded in QA. Real phone GPU, sustained temperature, throttling, haptics and battery drain remain open. |

## Source and rights

The shelter, terrain, materials, weather, C module, shaders and capture layouts were created for this repository. No stock photos, video samples, proprietary game assets, copied audio or new music were imported. The earlier explorer reference, injury recording and creature cue remain under the original project's provenance. Their underlying rights have not been independently audited for commercial distribution. The three supplied reference clips are excluded from both the app and repository.
