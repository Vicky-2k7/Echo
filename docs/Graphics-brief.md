# ECHO — Master Photorealistic Graphics, Environmental Simulation \& Cinematic Overhaul

## 1\. Mandatory project review and primary objective

Before implementing anything, review the entire previous ECHO development conversation, including:

- Existing Godot project and source code.
- Game engine version and rendering architecture.
- Island designs, geographical layouts and environmental assets.
- Storyline, characters and narrative progression.
- Existing gameplay mechanics and completed levels.
- Previously implemented graphical features.
- Unresolved issues and reported limitations.
- All five graphical reference videos, including their original low-poly environments, intermediate improvements and final cinematic results.

Treat the final graphical quality demonstrated across all five reference videos as the intended visual benchmark.

The objective is to fundamentally transform ECHO into a photorealistic, immersive, visually sophisticated, AAA-inspired open-world survival horror game.

ECHO must resemble a believable real-world environment rather than a cartoon, stylized illustration, low-poly game or artificial computer-generated world.

Every environment must appear physically believable, geographically natural, atmospherically immersive and professionally constructed.

Photorealism must originate from realistic geometry, physically accurate materials, coherent lighting, environmental simulation and natural movement—not merely cinematic filters applied to primitive assets.

Extract the graphical, physical and cinematic techniques demonstrated in the reference videos without recreating their unrelated train, racing, urban or vehicle environments.

ECHO remains a **mobile-first game**, with a higher-fidelity PC version planned for the future.

This document consolidates and supersedes all previous ECHO graphical overhaul prompts. Existing gameplay, narrative and functional requirements remain fully applicable.

---

## 2\. Professional 3D asset development pipeline

Establish a professional asset development and integration pipeline using Blender and Godot.

Replace simplistic, primitive and placeholder assets with geographically, architecturally and anatomically believable models.

Implement:

- High-quality 3D modeling.
- Procedural and modular modeling.
- Correct mesh topology.
- Realistic bevels and rounded edges.
- Smooth and weighted normals.
- Accurate physical proportions and dimensions.
- UV unwrapping and texture mapping.
- High-poly to low-poly texture baking.
- Normal and ambient occlusion baking.
- Physically accurate material assignments.
- Optimized collision meshes.
- Multiple levels of detail.
- GLTF/GLB asset integration.

Use properly licensed, high-quality photogrammetry, scanned assets and professional environmental asset libraries where procedural generation alone cannot achieve sufficient realism.

Maintain an asset attribution and licensing register.

Objects must possess realistic silhouettes, thickness, proportions, structural details and surface imperfections.

Do not attempt to conceal primitive geometry through darkness, fog, textures or post-processing.

---

## 3\. Physically Based Rendering and material realism

Replace flat-colored and artificial surfaces with physically based rendering materials.

Implement:

- Albedo and base-color maps.
- Normal maps.
- Metallic maps.
- Roughness maps.
- Ambient occlusion maps.
- Height and displacement maps.
- Physically inspired specular reflections.
- Micro-surface details.
- Detail normal maps.
- Material layering.
- Subsurface scattering where supported.
- Material-specific light interactions.

Apply realistic materials to:

- Wood.
- Rock.
- Soil.
- Sand.
- Metal.
- Glass.
- Concrete.
- Fabric.
- Skin.
- Vegetation.
- Water.
- Architectural surfaces.

Introduce natural imperfections such as scratches, rust, cracks, dirt, moisture, moss, damaged paint, stains and surface deterioration.

Implement advanced texture mapping using:

- Correct UV coordinates.
- Consistent texel density.
- Physically accurate texture scaling.&#32;
- Triplanar mapping.
- Texture blending.
- Anti-tiling techniques.
- Decal layering.
- Roughness variation.
- Surface aging.

Every material must communicate its physical properties through its appearance and interaction with light.

Avoid plastic-looking surfaces, stretched textures, repeated patterns, artificial glossiness and inconsistent material quality.

---

## 4\. Realistic terrain generation and geometry displacement

Reconstruct visually simplistic terrain using advanced terrain generation techniques.

Implement:

- Ridged multifractal noise.
- Fractal Brownian motion.
- Multi-layer terrain noise.
- Natural erosion patterns.
- Realistic elevation transitions.
- Geological variation.
- Terrain heightmaps.
- Geometry displacement.
- Adaptive geometry detail.
- Natural terrain material blending.

Create physically believable:

- Mountains.
- Cliffs.
- Valleys.
- Beaches.
- Rocky formations.
- Caves.
- Uneven forest floors.
- Muddy paths.
- Eroded surfaces.
- Coastal formations.

Use actual geometry displacement where visible silhouettes and surface irregularities require it.

Use offline mesh displacement, parallax mapping and normal mapping as optimized alternatives where runtime displacement is impractical.

Implement intelligent material distribution through:

- Slope masking.
- Height-based material blending.
- Surface orientation.
- Moisture masks.
- Environmental exposure.
- Erosion patterns.
- Noise-based transitions.
- Curvature and cavity masks.

Grass, moss, exposed rock, soil, sand, mud and snow where geographically appropriate must accumulate naturally according to environmental conditions.

Remove abrupt terrain material boundaries.

Preserve existing island geography, playable areas, important landmarks and narrative locations.

---

## 5\. Procedural foliage and environmental vegetation

Create dense, naturally distributed and geographically appropriate vegetation.

Include:

- Trees with varied heights, shapes and species.
- Grass.
- Bushes and shrubs.
- Vines.
- Roots.
- Ferns.
- Fallen branches.
- Dead vegetation.
- Natural vegetation clusters.
- Ground-level organic debris.

Vegetation distribution must respond to:

- Elevation.
- Terrain slope.
- Moisture.
- Environmental exposure.
- Soil conditions.
- Island climate.
- Surrounding geographical features.

Implement:

- Wind-driven foliage animation.
- Natural branch movement.
- Leaf translucency.
- Subsurface scattering where supported.
- Realistic vegetation shadows.
- Player interaction with nearby vegetation where practical.
- Distance-based vegetation detail.

Avoid identical tree models, repetitive rotations, artificial placement patterns and uniform vegetation density.

Use GPU instancing and Godot MultiMesh to render dense vegetation efficiently.

---

## 6\. Procedural architecture and structural realism

Upgrade existing settlements, abandoned structures and environmental architecture.

Apply procedural and modular modeling to:

- Abandoned houses.
- Wooden bridges.
- Fences.
- Staircases.
- Underground tunnels.
- Ruins.
- Cave structures.
- Damaged roofs.
- Walls.
- Doors and windows.
- Environmental debris.

Improve:

- Building geometry.
- Architectural proportions.
- Structural thickness.
- Visible interiors.
- Interior furniture.
- Architectural materials.
- Damaged walls.
- Broken windows.
- Structural deterioration.
- Abandoned environmental props.

Structures must appear professionally constructed, physically believable and naturally deteriorated.

Procedural generation must not produce visibly repetitive, randomly assembled or physically impossible architecture.

Integrate environmental storytelling through structural damage, abandoned belongings, photographs, damaged furniture and existing narrative clues.

Do not introduce unrelated modern cities or change the established storyline.

---

## 7\. Advanced lighting and shadow architecture

Implement a coherent, physically inspired lighting pipeline.

Include:

- Global illumination where supported.
- Baked global illumination alternatives.
- Image-based lighting.
- HDR environment maps.
- Environment-dependent ambient illumination.
- Directional shadow maps.
- Cascaded shadow maps where appropriate.
- Contact shadows.
- Screen-space ambient occlusion where supported.
- Soft shadow filtering.
- Dynamic object shadows.
- Vegetation shadows.
- Appropriate shadow bias.
- Realistic sun and moon illumination.
- Natural indoor and outdoor lighting transitions.

Objects must appear physically grounded rather than floating above terrain.

Lighting must respond consistently to:

- Environmental geometry.
- Weather.
- Time of day.
- Material properties.
- Light-source position.
- Occlusion.
- Atmospheric conditions.

Indoor environments, caves, forests and open landscapes must have distinct but naturally connected illumination.

Avoid artificial ambient lighting, excessively dark environments and inconsistent shadows.

---

## 8\. Advanced reflection architecture

Implement a scalable reflection system combining:

### Screen-space reflections — SSR

Apply SSR where supported to:

- Wet ground.
- Puddles.
- Water surfaces.
- Glass.
- Metallic objects.
- Reflective interiors.

### Planar reflections

Implement planar reflections where practical for:

- Calm water.
- Flat reflective surfaces.
- Wet floors.
- Puddles.
- Suitable mirrors and glass surfaces.

### Reflection probes and image-based reflections

Use reflection probes, environment maps and other optimized alternatives where advanced reflections are unavailable or excessively expensive.

Reflections must respond naturally to:

- Surface roughness.
- Viewing angle.
- Environmental lighting.
- Surface orientation.
- Environmental movement.
- Material properties.

Select reflection methods according to surface type, renderer capabilities and performance budget.

Avoid uniformly reflective environments and unrealistic mirror-like surfaces.

---

## 9\. Realistic ocean rendering and coastal simulation

Replace simplistic ocean surfaces with physically believable ocean rendering.

Implement:

- Superposition of multiple wave frequencies and amplitudes.
- Gerstner waves or FFT-based spectral ocean simulation where practical.
- Large ocean swells.
- Smaller surface ripples.
- Directional wave movement.
- Shoreline foam.
- Coastal wave interactions.
- Water depth coloration.
- Fresnel reflections.
- Refraction.
- Water transparency.
- Sunlight reflections.
- Surface normal variation.
- Ocean spray.
- Weather-dependent wave intensity.

Create realistic transitions between dry sand, wet sand, shallow water and deeper ocean.

Ocean movement must respond to wind, storms and environmental conditions.

The ocean surrounding every island must appear dynamic and geographically believable rather than resembling a flat animated plane.

---

## 10\. Fluid simulation and interactive water

Implement physically inspired water interactions.

Include:

- Rain-induced puddle ripples.
- Water displacement from footsteps.
- Splashes when objects enter water.
- Water interaction with moving characters.
- Localized flowing water.
- Water dripping from roofs and elevated surfaces.
- Surface disturbances.
- Coastal foam movement.
- Water spray.
- Particle-based splash effects.

Use fluid simulation where technically practical.

For mobile hardware, use optimized alternatives such as:

- Height-field simulations.
- Ripple shaders.
- Animated normal maps.
- Localized fluid effects.
- GPU particles.

Water must react to environmental events and player interaction rather than behaving like a static reflective texture.

---

## 11\. Physically inspired sky and volumetric clouds

Implement realistic atmospheric sky rendering.

Include:

- Physically inspired atmospheric scattering.
- Realistic sun and moon appearance.
- Natural horizon coloration.
- Time-dependent sky transitions.
- Three-dimensional cloud formations.
- Natural cloud movement.
- Multiple atmospheric layers.
- Realistic cloud density.
- Storm clouds.
- Sunlight scattering through clouds.
- Cloud shadows where practical.
- Weather-dependent sky appearance.

Implement volumetric clouds where supported.

Provide lightweight cloud alternatives for mobile devices that cannot support advanced volumetric rendering.

The sky must respond dynamically to weather and time-of-day systems.

---

## 12\. Ray-marched vapor, volumetric atmosphere and god rays

Implement advanced atmospheric rendering through ray marching, volumetric lighting and optimized platform-specific alternatives.

Include:

- Ground-level forest mist.
- Localized fog.
- Vapor near water.
- Smoke-filled interiors.
- Three-dimensional fog density.
- Height-dependent fog.
- Distance-dependent atmospheric extinction.
- Turbulent smoke movement.
- Atmospheric light scattering.
- Light attenuation.
- Shadowed volumetric regions.
- Weather-dependent atmospheric density.

Smoke must expand, disperse and respond naturally to wind.

Fog must possess spatial variation and visible depth rather than resembling flat transparent sheets.

Implement realistic crepuscular rays and atmospheric light shafts passing through:

- Forest canopies.
- Windows.
- Broken roofs.
- Cave openings.
- Clouds.
- Fog-filled environments.

Flashlights and other light sources must interact naturally with airborne particles and atmospheric density.

Light shafts must originate from believable light sources and respond to environmental occlusion.

Provide optimized mobile alternatives that preserve atmospheric depth without requiring unsupported volumetric rendering features.

---

## 13\. Advanced GPU particle simulation

Implement coordinated environmental particle systems for:

- Rain streaks.
- Rain impacts.
- Water splashes.
- Ocean spray.
- Fire and embers.
- Smoke and vapor.
- Dust.
- Airborne debris.
- Falling leaves.
- Insects.
- Destruction debris.
- Snow and blizzard particles where geographically appropriate.

Particles must respond believably to:

- Gravity.
- Wind.
- Surface collisions where practical.
- Environmental lighting.
- Weather intensity.
- Particle lifetime.
- Distance from the camera.

Use GPU-accelerated particles where supported.

Implement particle pooling, distance-based emission scaling and platform-specific particle budgets.

Avoid unnecessary particle overdraw, excessive GPU usage and visually repetitive particle behavior.

---

## 14\. Dynamic weather and environmental simulation

Transform weather from a superficial visual effect into an interconnected environmental simulation.

Create gradual transitions between:

- Clear skies.
- Overcast conditions.
- Light rain.
- Heavy rain.
- Thunderstorms.
- Fog.
- Strong winds.
- Daytime and nighttime conditions.
- Snowfall and blizzards where appropriate to established island climates.

Weather must influence:

- Cloud coverage.
- Sunlight intensity.
- Ambient illumination.
- Surface wetness.
- Water accumulation.
- Vegetation movement.
- Ocean conditions.
- Particle behavior.
- Atmospheric visibility.
- Environmental audio.
- Reflections.

Create a shared environmental state architecture so that all relevant rendering, physics, audio and gameplay systems respond coherently to changing conditions.

For example, during a thunderstorm:

1. Cloud coverage gradually increases.
2. Natural illumination decreases.
3. Wind becomes stronger.
4. Vegetation responds to wind.
5. Rain begins.
6. Exposed materials progressively become wet.
7. Puddles accumulate.
8. Reflections become more pronounced.
9. Footsteps produce water splashes.
10. Ocean waves intensify where appropriate.
11. Atmospheric visibility changes.
12. Environmental audio responds.
13. Lightning temporarily illuminates the surroundings.
14. Thunder follows with an appropriate delay.

When weather conditions improve, the environment must gradually recover rather than immediately resetting.

Do not simply activate rain particles while leaving the rest of the world unchanged.

---

## 15\. Dynamic surface wetness and water accumulation

Implement a physically inspired wetness system integrated with weather and material rendering.

Rain must progressively cause:

- Darkening of porous materials.
- Changes in surface roughness.
- Increased specular reflections.
- Puddle formation in suitable depressions.
- Wet footprints where appropriate.
- Water droplets on exposed surfaces.
- Water dripping from roofs.
- Localized runoff.
- Wet vegetation.

Wetness must vary according to:

- Material properties.
- Environmental exposure.
- Drainage.
- Shelter.
- Rainfall intensity.
- Surface orientation.

When rainfall stops, surfaces must gradually dry.

Avoid making every surface uniformly glossy or reflective.

Combine appropriate wet-surface shaders, reflection methods and fluid interactions.

---

## 16\. Procedural destruction and structural physics

Implement controlled, physically believable destruction for suitable existing environmental objects.

Include:

- Fragile wooden bridges.
- Damaged doors.
- Breakable windows.
- Unstable structures.
- Loose wooden planks.
- Fragile obstacles.
- Environmental props.

Implement:

- Pre-fractured meshes.
- Rigid-body physics.
- Collision-based reactions.
- Structural failure sequences.
- Debris particles.
- Dust generation.
- Appropriate impact sounds.
- Persistent destruction states where required.

Use optimized, event-driven destruction rather than continuously simulating every environmental object.

Destruction must integrate with the existing gameplay and save systems.

Ensure destruction cannot accidentally block mandatory story progression, destroy essential clues or create unrecoverable gameplay states.

---

## 17\. Character, creature and object fidelity

Upgrade existing characters, creatures and objects through:

- Anatomically believable models.
- Realistic physical proportions.
- Detailed clothing.
- Natural skin and hair rendering.
- Physically accurate surface materials.
- Improved animation transitions.
- Natural animation blending.
- Realistic fabric movement where feasible.
- High-quality object geometry.
- Surface wear.
- Environmental interaction.

Implement physically believable movement using:

- Character foot placement on uneven terrain.
- Inverse kinematics.
- Natural acceleration and deceleration.
- Weight transfer during movement.
- Appropriate ragdoll transitions.
- Realistic collision responses.
- Natural object inertia.

Where vehicles already exist or are required by the established gameplay, implement:

- Physically believable suspension.
- Terrain-responsive movement.
- Appropriate vehicle inertia.
- Natural collision behavior.

Improve interactions with:

- Doors.
- Movable objects.
- Hanging objects.
- Vegetation.
- Loose environmental debris.

Characters and objects must feel physically connected to the world.

Do not introduce unrelated vehicles or alter established character identities, behavior or gameplay roles.

---

## 18\. Living environmental simulation

Make every island feel alive even when the player remains stationary.

Adapt the environmental simulation techniques demonstrated in the reference videos to ECHO's survival horror setting.

Implement suitable ambient behaviors such as:

- Birds moving between trees.
- Insects reacting to light.
- Wildlife moving through vegetation.
- Branches responding to wind.
- Loose objects reacting to storms.
- Falling leaves.
- Water movement.
- Distant environmental activity.
- Flickering electrical equipment.
- Moving shadows.
- Naturally occurring environmental sounds.

Environmental behavior must remain consistent with each island's storyline, climate and horror atmosphere.

Use distance-based simulation and appropriate update frequencies to control performance costs.

Avoid introducing unrelated traffic systems, populated cities or unnecessary NPC crowds.

Environmental movement must contribute to immersion, realism and psychological tension.

---

## 19\. Emissive materials and controlled HDR bloom

Implement physically inspired emissive materials and controlled HDR bloom.

Apply them to:

- Illuminated windows.
- Lamps.
- Flashlights.
- Electrical equipment.
- Emergency lighting.
- Fire.
- Existing luminous environmental objects.

Emissive surfaces must appear genuinely illuminated rather than simply painted with bright colors.

Where appropriate, use actual lighting or baked illumination to affect surrounding surfaces.

Implement controlled bloom intensity and appropriate exposure response.

Avoid excessive glow, overexposure and artificial neon effects inconsistent with ECHO's visual identity.

---

## 20\. Cinematic camera and optical effects

Implement a professional cinematic camera architecture while preserving responsive gameplay.

Include:

- Natural camera acceleration.
- Smooth camera transitions.
- Controlled camera inertia.
- Subtle handheld movement.
- Camera collision avoidance.
- Cinematic framing.
- Appropriate field of view.
- Focus transitions.
- Cinematic depth of field.
- Controlled motion blur.
- Natural exposure transitions.
- Environmental camera shake.

Implement selective optical effects:

- Horizontal anamorphic light streaks.
- Physically inspired lens flares.
- Subtle lens imperfections.
- Appropriate motion blur.
- Natural focus and exposure adaptation.

Camera behavior should respond to physical circumstances such as walking, running, falling, exhaustion and environmental impacts.

Use cinematic effects selectively, particularly during scripted sequences and visually appropriate gameplay moments.

Provide accessibility settings to reduce or disable motion blur, camera shake and potentially uncomfortable camera effects.

Do not compromise mobile joystick responsiveness, visibility or player control.

---

## 21\. Cinematic time ramping

Implement controlled transitions between normal-speed and slow-motion presentation during appropriate scripted sequences.

Potential applications include:

- Structural collapses.
- Significant narrative discoveries.
- Dramatic environmental events.
- Escape sequences.
- Existing cinematic moments.

Coordinate:

- Animation playback.
- Particle simulation.
- Camera movement.
- Audio transitions.
- Physics timing.
- Cinematic effects.

Do not introduce arbitrary slow motion during normal gameplay.

Do not disrupt multiplayer synchronization, input responsiveness, save states or existing gameplay timers.

Use presentation-only temporal effects in multiplayer where global simulation changes would create synchronization problems.

---

## 22\. Cinematic color grading and image quality

Implement professional cinematic color grading.

Include:

- Filmic tone mapping.
- High dynamic range rendering where supported.
- Controlled contrast.
- Natural highlight roll-off.
- Realistic shadow coloration.
- Adaptive exposure.
- Environment-specific color grading.
- Consistent white balance.
- Subtle filmic presentation.
- High-quality anti-aliasing.
- Temporal stability.
- Reduction of visual flickering and aliasing.

Develop distinct visual moods for:

- Forests.
- Abandoned settlements.
- Caves.
- Beaches.
- Mountains.
- Nighttime environments.
- Storm conditions.

Avoid oversaturated colors, crushed blacks, excessive darkness, artificial contrast and generic horror filters.

Cinematic presentation must enhance an already realistic environment rather than conceal poor asset quality.

---

## 23\. Spatial environmental audio

Complement graphical and physical realism with immersive environmental audio.

Implement or improve:

- Three-dimensional positional audio.
- Distance attenuation.
- Environmental reverberation.
- Cave echoes.
- Indoor and outdoor acoustic transitions.
- Weather-dependent ambience.
- Surface-specific footsteps.
- Water interaction sounds.
- Wind through vegetation.
- Structural creaking.
- Distant environmental sounds.
- Audio occlusion where practical.

Audio must correspond to visible environmental events and physical interactions.

Avoid repetitive ambience loops and excessive horror sound effects.

Use silence deliberately to create psychological tension.

---

## 24\. Complete island-by-island environmental overhaul

Individually upgrade every existing island and environment.

### Forests

Create dense, believable forests featuring realistic vegetation, uneven terrain, natural shadows, organic ground debris, atmospheric fog and sunlight penetrating the canopy.

### Abandoned settlements

Create deteriorating structures with detailed interiors, cracked walls, damaged roofs, broken windows, realistic materials, abandoned belongings, environmental debris and atmospheric lighting.

### Beaches and oceans

Create natural coastlines, realistic sand, wet shoreline materials, ocean waves, coastal foam, rocks, reflective water and believable horizons.

### Caves and underground locations

Create detailed geological surfaces, moisture, localized mist, realistic darkness, reflective wet rock, natural acoustic effects and atmospheric flashlight illumination.

### Mountains and cliffs

Create realistic geological formations, natural erosion patterns, elevation-based vegetation, displaced surfaces and believable terrain textures.

### Weather and nighttime environments

Integrate realistic rain, thunderstorms, fog, cloud movement, wet surfaces, moonlight, lightning and environmental darkness with the existing game systems.

### Narrative and secret locations

Ensure hidden rooms, secret passages, underground structures, discoverable clues and significant narrative landmarks receive the same graphical attention as primary gameplay environments.

Preserve every island's identity, narrative purpose and established geographical layout.

Do not concentrate graphical improvements exclusively in a single demonstration environment.

---

## 25\. Godot rendering architecture and platform compatibility

Inspect the existing Godot version, rendering configuration and target hardware before implementation.

Select appropriate rendering methods for each supported platform.

Where applicable, use:

- **Forward+ rendering:** Advanced PC graphics.
- **Mobile rendering:** Supported smartphones.
- **Compatibility rendering:** Lower-end hardware and suitable fallback configurations.

Do not assume that every advanced rendering feature is available across all Godot rendering backends.

Implement:

- Renderer-specific capability detection.
- Supported shader variants.
- Platform-specific rendering configurations.
- Suitable graphical fallbacks.
- Hardware-aware graphics settings.
- Appropriate renderer selection during startup or platform-specific builds.

Do not migrate ECHO to another game engine without explicit approval.

Where advanced techniques are unsupported, implement technically appropriate alternatives.

Examples include:

- Offline displacement instead of expensive runtime geometry deformation.
- Baked illumination instead of unsupported real-time global illumination.
- Reflection probes instead of unsupported SSR.
- Localized ripple shaders instead of full fluid simulation.
- Pre-fractured meshes instead of unrestricted runtime destruction.
- Optimized fog shaders instead of expensive ray marching.
- Simplified cloud rendering instead of full volumetric cloud simulation.
- Instanced vegetation instead of individually rendered environmental objects.

Do not claim native renderer support for features that require custom implementations or approximations.

---

## 26\. Scalable graphics presets

Implement four scalable graphics presets.

### Low — Budget smartphones

- Optimized PBR materials.
- Baked lighting.
- Simplified vegetation.
- Lightweight water shaders.
- Low-cost atmospheric effects.
- Reflection probes.
- Reduced shadow distances.
- Reduced particle density.
- Optimized geometry and texture budgets.

### Medium — Standard smartphones

- Improved texture resolution.
- Moderate vegetation density.
- Selective dynamic lighting.
- Enhanced water rendering.
- Controlled bloom.
- Improved environmental shadows.
- Moderate particle and atmospheric effects.

### High — Gaming smartphones

- Detailed PBR materials.
- Higher vegetation density.
- Advanced atmospheric effects where supported.
- Dynamic shadows.
- Enhanced reflections.
- Detailed water simulation.
- Improved environmental geometry.
- Cinematic color grading.

### Ultra — PC

- Maximum practical environmental detail.
- Advanced screen-space and planar reflections.
- Ray-marched atmospheric effects.
- Volumetric clouds and lighting.
- Advanced ocean simulation.
- High-resolution textures.
- Dense vegetation.
- Higher-quality shadows.
- Advanced cinematic rendering.
- Higher environmental simulation and physics budgets.

Every graphics preset must preserve ECHO's visual identity.

Lower graphics settings must reduce rendering complexity rather than reverting the game to generic low-poly visuals.

Allow individual graphics settings to be adjusted independently where practical.

---

## 27\. Performance optimization and world streaming

ECHO remains mobile-first. Photorealism must not come at the expense of playability.

Implement:

- GPU instancing.
- Godot MultiMesh rendering.
- Procedural instancing.
- Level of Detail — LOD.
- Hierarchical LOD.
- Frustum culling.
- Occlusion culling.
- Distance-based visibility.
- Texture compression.
- Mipmapping.
- Texture atlases where beneficial.
- Mesh optimization.
- Shader optimization.
- Asynchronous asset loading.
- Terrain and world streaming where necessary.
- Particle pooling.
- Physics simulation optimization.
- Dynamic resolution scaling where supported.
- Configurable shadow distances.
- Vegetation density scaling.
- GPU, CPU and memory profiling.

Use instancing for large quantities of:

- Trees and vegetation.
- Rocks.
- Building components.
- Windows.
- Environmental props.
- Ground debris.
- Repeated architectural details.

Introduce variation in scale, rotation, materials and placement to prevent visible repetition.

Establish independent performance budgets for:

- Geometry.
- Textures.
- Lighting.
- Shadows.
- Reflections.
- Particles.
- Vegetation.
- Volumetric effects.
- Physics.
- Environmental simulation.
- Post-processing.

Target stable 30 FPS on supported lower-end smartphones and 60 FPS on capable devices, subject to measured hardware performance.

Prioritize:

- Consistent frame times.
- Responsive gameplay.
- Reasonable memory consumption.
- Manageable thermal load.
- Battery efficiency.
- Stable asset streaming.
- Minimal loading interruptions.

Measure performance during actual gameplay rather than relying exclusively on isolated rendering benchmarks.

---

## 28\. Preservation of existing ECHO functionality

Do not remove, simplify, replace or break existing:

- Storyline.
- Island progression.
- Survival mechanics.
- Physical treasure map.
- Hidden clues and mysteries.
- Environmental storytelling.
- Secret passages.
- Discoverable locations.
- Mobile joystick controls.
- Friend rescue mechanics.
- Multiplayer functionality.
- Inventory systems.
- Interaction systems.
- Save and progression systems.
- Existing cinematic sequences.
- Character behavior.
- Existing level objectives.
- Established horror mechanics.

Visual, physical and environmental improvements must integrate with the existing game architecture.

Do not unnecessarily rebuild successfully functioning gameplay systems.

Where an existing feature is incomplete, preserve its intended requirements and clearly identify its implementation status.

---

## 29\. Absolute visual quality standards

The following visual problems are unacceptable wherever they can reasonably be corrected:

- Cartoon-like environments.
- Comic or illustration-style graphics.
- Generic low-poly aesthetics.
- Primitive placeholder buildings.
- Artificially shaped trees.
- Flat-colored objects.
- Plastic-looking materials.
- Uniformly glossy surfaces.
- Floating objects.
- Unrealistic character proportions.
- Repetitive environmental assets.
- Abrupt terrain transitions.
- Flat fog layers.
- Static water.
- Artificial lighting.
- Excessive bloom.
- Excessive darkness used to conceal poor assets.
- Visible texture stretching.
- Unnatural environmental movement.
- Inconsistent physical scale.
- Unrealistic structural geometry.
- Disconnected environmental effects.
- Excessive cinematic filters.

Environments should remain visually convincing even when cinematic post-processing is disabled.

Photorealism must be established at the geometry, material, lighting and environmental simulation levels.

---

## 30\. Mandatory implementation sequence

Execute the overhaul in dependency-aware phases.

### Phase 1 — Existing project audit

Inspect all existing scenes, assets, shaders, rendering settings, gameplay dependencies, island layouts and platform limitations.

Identify completed, incomplete, failed and unverified graphical systems.

Establish baseline screenshots and performance measurements where possible.

### Phase 2 — Professional asset pipeline and geometry reconstruction

Replace placeholder geometry and establish the Blender-to-Godot asset pipeline.

Improve environmental, architectural, character and object models.

### Phase 3 — Terrain, vegetation and material realism

Implement terrain generation, displacement, slope masking, PBR materials, texture mapping, procedural foliage and terrain blending.

### Phase 4 — Lighting, reflections and atmosphere

Implement shadow mapping, image-based lighting, global illumination alternatives, reflection systems, realistic sky rendering and volumetric effects.

### Phase 5 — Environmental simulation

Implement dynamic weather, surface wetness, ocean rendering, interactive water, particle systems and ambient environmental behavior.

### Phase 6 — Physical realism

Implement controlled destruction, object interactions, character movement improvements and appropriate physics systems.

### Phase 7 — Cinematic presentation

Implement camera improvements, optical effects, controlled motion blur, time ramping, color grading and spatial audio.

### Phase 8 — Representative environment validation

Create a representative high-fidelity environment inside the actual playable game.

Validate the combined graphical pipeline, visual quality, gameplay compatibility and performance before applying it universally.

### Phase 9 — Complete island integration

Apply the validated graphical pipeline to every existing island, environment and narrative location.

### Phase 10 — Optimization and regression testing

Profile and optimize all supported graphics presets.

Verify existing gameplay systems, mobile controls, multiplayer functionality and progression.

Do not restart successfully completed work unnecessarily.

Continue from the existing project's actual implementation state.

---

## 31\. Mandatory reference-video technique coverage

Create a comprehensive traceability matrix covering every unique graphical and physical technique demonstrated across all five reference videos.

The consolidated mandatory technique register includes:

1. Professional Blender-based 3D modeling.
2. Procedural modeling.
3. Physically Based Rendering.
4. Texture mapping.
5. Normal mapping.
6. Geometry displacement.
7. Ridged fractal terrain.
8. Slope masking.
9. Procedural foliage.
10. Procedural architecture.
11. Procedural and GPU instancing.
12. Shadow mapping.
13. Image-based lighting.
14. Global illumination.
15. Screen-space reflections.
16. Planar reflections.
17. Ocean wave spectrum.
18. Ray-marched vapor.
19. Volumetric clouds.
20. Volumetric lighting.
21. God rays.
22. GPU particle simulation.
23. Emissive materials and bloom.
24. Anamorphic lens effects.
25. Cinematic color grading.
26. Procedural destruction.
27. Suspension physics where applicable.
28. Environmental simulation adapted from traffic simulation concepts.
29. Fluid simulation.
30. Motion blur.
31. Time ramping.

Supporting requirements such as dynamic wetness, coordinated weather simulation, spatial audio, inverse kinematics, environmental interaction, asset streaming and hardware optimization must also be included in the implementation register.

Consolidate overlapping techniques into shared systems rather than duplicating rendering architectures.

For every technique, document:

- Implementation location.
- Relevant source files.
- Actual in-engine functionality.
- Supported rendering backends.
- Supported graphics presets.
- Mobile alternatives.
- Performance impact.
- Visual evidence.
- Implementation status.
- Remaining limitations.

Do not mark a technique as completed merely because a shader, configuration file, asset or code implementation exists.

Completion requires functional verification within the playable game.

---

## 32\. Testing and visual acceptance criteria

Do not stop after producing graphical plans, documentation, placeholder shaders, static mockups or isolated demonstration scenes.

Implement actual graphical improvements throughout the existing playable game.

Capture genuine in-engine before-and-after screenshots and gameplay recordings using comparable camera positions, graphics settings and environmental conditions.

Test representative environments during:

- Daylight.
- Nighttime.
- Clear weather.
- Heavy rain.
- Thunderstorms.
- Fog.
- Indoor exploration.
- Forest exploration.
- Coastal exploration.
- Cave exploration.
- Environmental interactions.
- Structural destruction.
- Cinematic sequences.
- Mobile gameplay.
- Multiplayer gameplay where applicable.

Verify:

- Geometry realism.
- Material realism.
- Environmental detail.
- Texture quality.
- Reflection accuracy.
- Lighting consistency.
- Shadow quality.
- Atmospheric depth.
- Water realism.
- Vegetation quality.
- Character animation.
- Environmental physics.
- Rendering stability.
- Mobile compatibility.
- Frame rates.
- Frame times.
- Memory consumption.
- Thermal performance where measurable.
- Gameplay regressions.

Do not use AI-generated concept images, offline Blender renders, prerendered footage or static mockups as evidence of actual interactive gameplay quality.

Test on available physical hardware where possible.

If physical mobile hardware is unavailable, explicitly identify mobile performance and compatibility as unverified rather than presenting estimated results as measured evidence.

---

## 33\. Final deliverables and completion report

The final deliverable must contain genuine, interactive, in-engine improvements integrated into the existing ECHO game.

Provide a comprehensive completion report containing:

- Summary of the original project state.
- Implemented graphical architecture.
- Updated asset pipeline.
- Island-by-island improvement status.
- Complete reference-video technique traceability matrix.
- Supported rendering backends.
- Supported graphics presets.
- Genuine before-and-after screenshots.
- Actual gameplay recordings where possible.
- Measured performance results.
- Hardware and testing configurations.
- Memory and rendering stability results.
- Gameplay regression test results.
- Asset licensing and attribution information.
- Remaining limitations and unresolved issues.

Clearly distinguish between:

- Implemented and verified functionality.
- Implemented but unverified functionality.
- Platform-specific approximations.
- Unsupported functionality.
- Pending development work.

Do not falsely claim AAA graphical fidelity, mobile compatibility or successful implementation without supporting evidence.

Do not conclude the development work prematurely when additional requirements can reasonably be completed using available tools, assets and resources.

If a genuine technical limitation prevents completion, identify the exact blocker, explain its impact and provide the closest practical alternative.

---

## 34\. Final development objective

ECHO must become a professionally constructed, visually sophisticated, physically believable and atmospherically immersive open-world survival horror experience.

Achieve the closest technically feasible graphical fidelity to the final results demonstrated across all five reference videos while maintaining mobile-first performance and preserving every existing gameplay requirement.

The player must experience realistic environments, natural lighting, believable weather, responsive physical interactions, convincing environmental detail and cinematic presentation as parts of one coherent living world.

The objective is not to make ECHO look like a better low-poly game.

The objective is to eliminate its artificial visual identity and establish a realistic, immersive world.

**ECHO should not merely look cinematic. It should feel like a real world that the player has physically entered.**