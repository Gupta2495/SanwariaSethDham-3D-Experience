# Sanwaliya Seth · R25

Revision 25 (21 Dec 2026) answers the owner's 16 review pins, each measured on Google satellite views at zoom 20 (coordinates in `r24_hand.json`). Walls: the wall across the plaza is gone, the pillared wall runs on to the police-station wall that meets the temple, the campus west wall meets the temple, and the owner's east boundary is one continuous wall on the north edge of the south-gate road. Roads: a straight road between parking and market, a continuous road along the north of the parking, the south-gate road on its real line, and no duplicate ribbons beside the corridor. Buildings: the market block filled to its road edges, Yashoda Vihar rebuilt to its real outline (the old yard shells in temple.glb are hidden at load), New Dharmashala as the hotel ring with two courtyards plus the cottage wings and gardens, the bus stand, the Prasad counter sheds and Vaid Vidyalaya east of the parking, and the shop strip west of the market. Stray houses around the parking are removed and the parking outline follows the satellite view.

# Sanwaliya Seth · R24

Revision 24 (21 Dec 2026) re-measures the owner's highlighted spots on Google satellite views at zoom 20 and 21 (0.085 to 0.17 m per pixel), each registered to the model by feature matching. The measured lines live in `artwork/reference/context/r24_hand.json` (coordinates only).
- Toran Dwar road: two carriageways with a planted median that starts behind the Toran's central pier: pillar, planted bed, pillar, every 4.2 m for 177 m, in the rhythm of the pillars on the temple-entrance semicircle. The carved pillared wall runs on the south edge, 13 m from the median. The Toran moved 16 m east onto the median and widened to 22 m.
- The provisional lanes that crossed the Yashoda plaza, the temple and the south field are gone. Measured streets replace them: the New Dharmashala road (about 15 m south of the old one), the south-gate road, the road behind the temple and the lane east of Yashoda Vihar. The plaza south of Yashoda is paved.
- Boundary walls near the temple are measured: the south boundary from the south gate to the temple's south-west corner, the campus west wall from the north-west gate to the temple's north wall, and the plaza's west wall. Each one meets the temple compound.
- Yashoda Vihar's entrance is on its east front, facing the campus exit gate. The New Dharmashala gate is at the compound's north-east corner, off the road.
- Bharat Plaza is a courtyard block south of the Toran road. The New Dharmashala outline fits the satellite (117 m front). Houses keep off the measured roads, plazas and compounds, and no two houses overlap.

# Sanwaliya Seth · R23

Revision 23 (21 Dec 2026) corrects R22 against close Google satellite views (zoom 19), each registered to the owner's map by feature matching (0.31 m per pixel) and so to the model frame. The covered approach now follows the real route: a straight dark-roofed double corridor from the south campus gate (map X 228) and the two white canopies curving north-west to the NW gate, lanes 7.8 m either side of the centreline (`CENTRE` in approach.py, `approachLine` in paths.js). The E-rides stand moved 13 m west, clear of the corridor. Parking blocks, bays, the three tree rows and Meera Rangmanch follow the real 81 degree block axis; market stall rows run on the same axis. The Toran Dwar sits just east of Bhakt Meera Bai Circle and its pillared wall runs on the south edge of the Toran road. Traced streets keep clear of the approach and the pillared wall, and no houses stand on the open campus land or the Toran road. The satellite views are not in the repository.

# Sanwaliya Seth · R22

Revision 22 (21 Dec 2026) follows the owner's annotated Google Maps screenshot. `reference/context/trace_r22.py` fits the map to the model frame (1.28 m per pixel, 0.25°, mean road error about 2.6 m) and writes `r22_trace.json`: owner outlines (parking lot, west parking, two shopping rows, Yashoda Vihar, New Dharmashala compound), boundary walls (black), gates (red), Toran Dwar and pillared wall (purple), traced streets and built-up land. `town.py` now builds the parking lot and west parking inside those outlines, shopping rows whose shutters and awnings face the parking, the Prasad counter on the lot's east edge, concrete walls with openings at the red gates, open gates at the new south campus gate, New Dharmashala (top-right corner) and Yashoda Vihar, the pillared wall, streets missing from OSM, and houses only on built-up land, each turned to its nearest street. `approach.py` extends the covered pillared approach from the new south gate to the NW gate and drops pillars outside the campus. The Toran Dwar is runtime geometry in `web/toran.js`. Run town.py, plants.py, approach.py, then corridor20.py. The map screenshots are not in the repository.

# Sanwaliya Seth · R21

Revision 21 moves the side exit to the temple shoulder, leaves the east frontage open and links both parking ends with concrete lanes. Parking connections are inferred from the full reference. Run town.py, plants.py, approach.py and corridor20.py then finish21.py on the R19 base. The complete scene is arrival.blend.

Revision 20 adds a north exit at the inferred cross-path, perimeter relief, warm tiles, cool grey grass-grid stones and canopy supports. Run corridor20.py after approach.py and finish20.py with the R19 Blender scene. The complete update is in arrival.blend and the explorer. The standalone GLBs are component studies. Download darshan.png separately into renders from the portrait link.

Revision 19 uses the five supplied Google Maps screenshots for approximate context. The approach has 20 ft (6.096 m) clear from concrete road to crossbeam. Other heights, widths and supports are illustrative. Run town.py, plants.py, details.py then approach.py in that order before environs.py with the Revision 16 Blender scene.

Revision 18 covers a 3 km square centered on the shrine. Run widen.py with the OSM XML extract, then town.py. The supplied wider.geojson already contains those roads. Mapped centerlines are clipped at the boundary. Adjacent local paths, east pillar spacing, fields and courtyard blocks are approximate inferences only. This stage predates the labeled reference images. Region, Local roads and Gate plan are north-up views. The web camera stays at least 0.65 m above the level study ground. The Blender free camera has no navigation limits.
Revision 17 adds a level context study, lighting, layered planting and furnishings. The original terrain is hidden in Blender. Run town.py, plants.py and details.py, then run environs.py on the prior assembled scene. The browser adds the three JSON layers to the temple GLB. The Blender file includes all layers. Reference roads and parking outline © OpenStreetMap contributors https://www.openstreetmap.org/copyright . Buildings, access link, shelters and parking arrangements are schematic. The guided viewpoints do not describe an accessible route.
Revision 16 uses CC0 surface maps listed in model/materials.txt. Run finish16.py on the assembled Blender scene to apply the materials. The GLB uses normal maps, Blender uses projected color and roughness with bump shading.
Revision 15 restores the R13 offering fan. The three towers use stepped sandstone faces, recessed joints, corner bands and a gold finial. Carvings and dimensions are estimated from photographs. R9 images and PDFs below are historical.
The original darshan.png and fixed fan of stylized notes share the shrine frame. After the R9 build run python dress.py and blender -b -P place.py from model.

# Shri Sanwaliya Seth Temple • Mandphiya
**Pandora Box of Stories / Nikhilesh Gupta** · V9 · Checkpoint 2 draft

## Revision 9 · exterior

[Garden and towers review](Garden-and-towers.pdf) · [Courtyard panorama](renders/panorama.jpg) · [Towers and roof details](model/towers.glb) · [Full scene](model/temple.glb)

Latest references supplied by the owner, capture dates and image reuse terms unknown. Used for visual comparison only.

1. Oblique close view with a crest in the corner — narrowing stone courses, projecting vertical ribs, a stepped gold crown and two smaller lateral towers. The carving rhythm is inferred. Raised facets and diamond bosses represent finer ornament. The model omits temporary fittings and reproduces no crest.
2. Axial aerial view — green and dry lawns separated by the crosswalk, diamond paving continuous through the centre, planting along the paths, trees beside the two shrines. The drier right-hand patches represent that photo and can change seasonally. The transient red runner from the other photo was omitted.
3. Equirectangular lawn photograph — gallery roof profile, window screens, low planting, edge mouldings and mast. The model panorama is an original render from an estimated point, not registered to a surveyed camera.

The model has 11,029 parts. The full GLB includes the base, courtyard, sanctum, towers and landscape sources. The towers file also contains the mandap roof ornament. The entrance source is an overlapping subset. Stonegrain and lawn maps are original seeded noise textures. GLB embeds them, OBJ uses adjacent PNGs and MTL, Blender uses procedural noise and bump shaders. The online viewer has selectable fabric and a coloured light study. No murti has been added. Stone colour, ground heights, carved motifs, planting, distant context and illumination are simplified. No survey accuracy is claimed.

Rebuild with the commands below, installing NumPy for texture.py and running panorama.py in Blender after review.py. The panorama is a 2048 × 1024 equirectangular JPEG. The other stills use the settings in review.py and are review previews. Gate and interior close-ups unchanged by this revision are retained from the earlier model. The earlier PDF studies and historical comparison files below remain available for context.

## Earlier consolidated review · revision 8

[Interior review](Interiors.pdf) · [Interactive explorer](https://sanwaliya-explorer.ng241.chatgpt.site/#sanctum) · [Full GLB](model/temple.glb) · [Sanctum only](model/sanctum.glb) · [Editable scene](model/arrival.blend)

The latest owner instructions expand the earlier doorway-only study to include the room and an empty niche. All figures, people, photos, lettering and logos are omitted. No image textures were used. Use the Empty niche centre marker in Blender for alignment. The rear wall is under the central shikhar. In the local Z-up site frame, the marker is at (1.8, 0, 3.4) metres before the site rotation of -4 degrees. The GLBs use Y up and share a site origin. The full model includes the individual exports already.

### Reference interpretation

Each item below refers to photographs supplied in this conversation. Dates and reuse licences are unknown. Where the image source is visible it is noted. Geometry and materials are original approximations.

* Corridor side photo — raised plinth 0.61 m above model lawn, stone mouldings and repeated supports. The corresponding height above the underlying court varies.
* Three smaller temple photos — enclosed rear chambers, front columns, projecting roofs, timber-coloured doors and white steps. Their matching size and position are inferred.
* Garden and lateral temple photos — diamond paving, planted borders, rails, trees, light poles, one central and two flanking shikhars.
* Outer dome photo — recessed rings, tracery, inlaid floor, a separate green and magenta lighting study. The event and permanence of this lighting are unknown.
* Four main hall photos — double-height hall, decorative scalloped gold band, pale upper balustrade, central rails and nested door frame.
* Five sanctum photos, including a sanwariya_pixels watermark — gold floral wall, canopy with flanking domes, arch, umbrella, silver ceiling and stepped pedestal. The model uses purple cloth. The website also offers crimson and blue. Furniture, garlands, offerings, fans, fine carvings and fittings are simplified or omitted. The reliefs on the pedestal are schematic. No surveyed dimensions or measured accuracy percentage are available.

### Rebuild and verification

Run from model/ with Python 3, Sculta 0.4.7 and Blender 4.3.2. Sculta limits each source to 4,096 statements. The first five files in the export list are assembled into the full scene. The sixth, entrance.sculta, is an overlapping subset for separate viewing.

```sh
python build.py
SCULTA=/path/to/sculta python export.py
python check.py > joints.txt
blender -b -P coverage.py > coverage.txt
for f in review access drape lights finalise panorama; do blender -b -P "$f.py"; done
```

The full OBJ + MTL and GLB contain 11,029 parts. Sculta produces geometry, export.py assigns materials and Blender adds terrain, context, cameras and review lighting. The review stills are JPEG previews, not final video frames. Camera transforms are in cameras/views.json. The separate lighting study uses lights.py. The camera list describes stills only. Geometry checks address model continuity and file integrity, not real-world survey accuracy. Prior gate studies, Phase 0 drawings and earlier comparison PDFs below are historical. Current files and settings above take precedence.

## Outer gate · revision 7

[Gate access PDF](Gate-access.pdf) · [Front](renders/stairs.jpg) · [Ramp](renders/ramp.jpg) · [Overhead](renders/landing.jpg)

The broad central stairs and two side flights share a landing across the gate. Model assumptions include ten levels rising 1.39 m, widths of 10 m centrally and 6 m on either side, a wider inside descent and metal rails. The lateral ramps each use two 8.34 m runs with a 1.8 m level section between them. The estimated 1 in 12 slope and mirrored left ramp show a possible arrangement. These are visual modelling choices. Actual dimensions, accessibility and code compliance remain unverified.

User-supplied photographs, no reuse licences shown. The Vinay Singh screenshot shows the broad stair and threshold. The wide photo with no visible credit shows the central and side flights. The earlier Shivraj Kumawat view shows the right rail and incline. No signage, people or photo textures were incorporated.

## Covered entrance · revision 6

[Mobile review](Covered-entrance.pdf) · [Roof](renders/roof.jpg) · [Below](renders/inside-study.jpg) · [Open gate study](renders/open-study.jpg) · [Hall](renders/hallroof.jpg)

The owner confirmed overhead cover between the gate and the inner perimeter. The straight roof rests on two rows of columns. A continuous lower roof spans the junction beneath a raised semicircular vault. The gardens remain open. This supersedes the ground crescent in earlier studies. The raised portion is a simplified exterior volume. Its interior construction, ceiling shape, heights, roof thickness, bay spacing and exact counts remain provisional. Run blender -b -P visibility.py for the two brighter inspection images with lifted shadows. The open study hides the grille for visibility. The saved model retains it. The main hall has a broader stepped front crown, a smaller intermediate crown and stepped pavilion roofs.

Additional user-supplied references, undated, no reuse licences or source links provided. No image textures or lettering copied.

- Mukesh.Xd aerial — straight cover, rounded junction and two end walls.
- Frontal aerial with blue sky, supplied twice — lighter vault and lower roof behind it.
- Lateral aerial — colonnade beneath the straight roof and its contact with the curve.
- Diagonal aerial with cream heading — perimeter roof levels and garden extent.
- Open gate photo — pointed side arches and upper bays on both sides.
- Close aerial above the hall — stepped front crown and upper roof composition.
- Two garden views — two tiers of openings and flanking pavilion silhouettes.

Run blender -b -P coverage.py in model to sample upward rays on the exported OBJ. All 12,327 samples hit overhead geometry within 8 m from z=3.7 m, on a 0.25 m grid across the central 12 m of the passage and a transverse line along the east gallery. This tests coverage only. See model/coverage.txt and model/joints.txt.

## Main entrance · revision 5 background

[Phone review](reference/Main-gate-v5.pdf) · [Front](renders/gatefront.jpg) · [Right passage](renders/gateside.jpg) · [Wings](renders/gatewide.jpg) · [Entrance GLB](model/entrance.glb)

Three user-supplied Google Maps screenshots identify the main gate. No individual photo URLs, capture dates or reuse licences were supplied. The images informed geometry only.

* Shivraj Kumawat, oblique view — lower right opening, projecting roof, ramp rails and screened side wing.
* Rahul Lakhara, full frontal view — stairs, pier width, closed leaves and the three principal upper bays.
* LoveKing786, close frontal view — fan grille, scalloped arch, inner curved rail and broad horizontal band.

The model uses the east approach from the satellite study. The estimated 6.4 m opening rises about 8.2 m above the landing. Ten step levels, a roughly 1.4 m rise from the forecourt, tunnel depth, inside descent, roof heights and exact left passage proportions are provisional. Revision 7 adds an estimated ramp layout. The closed position matches the photos and says nothing about normal access. The band stays blank. Clay and darker grille tones distinguish forms. Gold finish and carving await approval. No percentage accuracy has been established.


Open [the site sketch](reference/site.svg) and [the night map](reference/night.svg). Phase 0 notes follow the current review.

## Reading the overhead views
[Site aligned](renders/connections.jpg) · [North up](renders/plan.jpg) · [Approach and dining courts](renders/district.jpg) · [Oblique](renders/link.jpg) · [Previous north-up plan](reference/before-plan.jpg)

The first two supplied Google Maps screenshots (wide and close, imagery dates unknown) were compared with the previous plan and the earlier satellite references. The screenshots remain reference material only. No user interface, personal location marker, text or satellite textures were incorporated.

[Historical V4 comparison](Connections.pdf) · [West](renders/west.jpg) · [Garden](renders/middle.jpg) · [East](renders/east.jpg) · [Audit](model/joints.txt)

The second set of three user-supplied Google Maps screenshots shows the entrance, garden and western hall. The 20 m scale bar in the western image spans about 110 pixels. This suggests roughly 0.18 m per pixel locally. The three views were matched using overlapping paths and roof corners. Perspective, roof displacement, local orientation and obscured edges limit precision. Do not use for construction or wayfinding.

The revised enclosure spans about 152 × 110 m. Local positions along the axis are the tower at 0 m, upper step at 57 m, transverse walk at 80 m, east gallery at 126 m, crescent centre near 132 m and gate at 188 m. Previous study positions at 140 and 196 m for the garden edge and gate are superseded. The tan area south of the forecourt represents the VIP parking label with a rough footprint. The teal northern parking layer remains in arrival.blend. No operating rules or capacity are inferred from the VIP marker.

The western links are narrower than the earlier domed rows. The stepped corner returns meet the eastern gallery, which spans above the central opening. The northeast right-angle band is a surface trace only. The paired curved bands farther east, the rear lintel obscured by trees, all roof heights and the auxiliary courts remain provisional. Phase 0 sketches in reference/site.svg and night.svg and the revision 3 archive are historical.

Run python check.py inside model after generating temple.obj. It independently checks the GLB gallery bounds against OBJ and compares 21 roof plates against the exported vertices in local axes within 1 mm numeric tolerance, tests their connected contact graph, checks penetration at the two arm-to-hall contacts, and tests the centreline from x=67 to 217 m between 1.81 and 3.5 m height for grille contact only. Two local lines at y = ±8 m check for obstructions between heights 1.81 and 3.5 m from x = 180 to 196 m. This does not establish structural stability, interior navigation or physical site dimensions. The gallery is made of touching solids, not a single boolean mesh.

## Checkpoint 2 • Building connections · Revision 4

[Front](renders/front.jpg) · [Three-quarter](renders/quarter.jpg) · [Low aerial](renders/aerial.jpg) · [Plan](renders/plan.jpg)

### Visual audit • [Southeast](renders/south.jpg) · [Measurements](reference/proportions.csv)
The prior elevation study used the same primary hall geometry. In Revision 4 the front, southeast and garden cameras are inside the eastern gallery for an unobstructed view. Do not apply the old view scores to these new frames. The revised Sculta geometry separates the ground arcade from a second open gallery. It includes a projecting balcony, smaller upper columns, cusped arch openings, returned eaves, a forward porch and staggered roof masses. There is no modelled interior floor plan. Detached pavilions, secondary roofs and the depth of the side bays remain estimates. The southeast eave appears high and the front elevation a little wide. The crown is a compromise between the three views.

These measurements belong to the earlier two-level facade study. They are not a continuity score. For each photo I marked the approximate front platform and main finial tip, excluding the flag. I measured the heights of the balcony band, upper eave, high hall roof crest and visible outer spire above that platform. I also measured the width of the tower cap excluding scaffolding and the facade width or projected porch-to-tower horizontal offset. Each length is divided by that view's platform-to-finial height. Similarity is the smaller ratio divided by the larger. Equal-weight means of the six checks give front 93%, northeast 92%, southeast 90%, about 92% overall. These are manual comparisons on the same three photos used to tune the model and lenses. They measure selected image proportions only. They cannot verify survey accuracy, fine carving, hidden surfaces, or the entire complex.

Run python reference/compare.py to reproduce the arithmetic from the manual readings. Study frames were viewed at 720 × 480. Photo 1 used the original 1280 × 720 image cropped to 670 × 660 from (310,0). Photo 2 was resized to 760 × 428. Photo 3 used a 600 × 570 crop from (405,20). Photos 1–3 are the Incredible India links below. No reference photo is in the mesh. Blender 4.3.2 Cycles used 6 samples for the three main comparison cameras and 3 for the overhead and context views. The level of detail is for massing review.


The approximate 1.5 km terrain uses [AWS Terrain Tiles](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/2894/1758.png) at roughly 35 m spacing, blended to a flat pad at the temple. Height origin approximately 435 m. [Terrain credits and source licences](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The 14 OSM roads use indicative 6 m widths. See reference/context/NOTES.txt. Town footprints were absent in that extract. Buildings beyond the compound, highway, fields, detailed landscaping and satellite underlay are omitted. No height survey.

Review assumptions include a 38.6 m tower including finial, hall crowns around 17–18 m, gate about 16 m and gallery eaves about 5 m. The west end, secondary towers, pavilions, small support blocks, gallery rhythm, provisional gate, doorway, paths and planting are simplified. The model leaves the sanctum closed. Individual solid checks do not establish assembly accuracy. No materials, carving, night pass or motion approved yet.

## Position and approach
Use **24.6611832 N, 74.4016374 E** for the site pin. [OSM worship node](https://www.openstreetmap.org/node/14094093001) checked 14 Aug 2026 agrees within 3 m with [Apple Maps](https://maps.apple.com/place?place-id=IC636C2B21A7642C9). Both fall near the west end of the temple. The pin does not establish a surveyed tower centre. The starting coordinates fall roughly 210 m southwest.

[Google map](https://www.google.com/maps/@24.66118,74.4016653,18z) and [satellite](https://www.google.com/maps/@24.66118,74.4016653,420m/data=!3m1!1e3) show the formal lawn axis running roughly **094° true** from the shrine through the eastern forecourt. The west end is close to town buildings. The east entrance is the architectural front. Current queue routing may differ. North and south side openings need field confirmation. The repeated small roofs around the gardens suggest covered galleries. Keep the space around the western shrine distinct from the long garden paths until the parikrama route is verified.

[OSM local extract](https://api.openstreetmap.org/api/0.6/map?bbox=74.398,24.658,74.406,24.665) has a point for the temple and no usable enclosure or gate polygon. [Parking space](https://www.openstreetmap.org/way/1228404879) lies about 300 m north. [Bhakt Meera Bai Circle](https://www.openstreetmap.org/node/14094087801) is northwest. [Approach road](https://www.openstreetmap.org/way/261590900) runs from the [NH27/NH48 corridor](https://www.openstreetmap.org/#map=16/24.7180/74.3775) near Bagund to the circle. Older maps use NH76. The final pedestrian connection to the eastern gate is unresolved. For D1 use local trees or extend context to the highway junction about 6.7 km away. D2 should align with the last eastern approach only.

### M1 · WGS84
|Place|Latitude, longitude|From Mandphiya|
|---|---|---|
|[Chhapar / Bagund Prakatya Sthal](https://www.openstreetmap.org/node/14094111801)|24.7179093, 74.3801719|6.65 km NNW|
|[Bhadsoda / Bhadsora](https://shri-sanwariya-seth-temple.wheree.com/)|24.714242, 74.365470|6.93 km NW|
|Mandphiya|24.6611832, 74.4016374|Origin|

Bhadsoda is about 1.54 km west-southwest of Prakatya Sthal. [Second listing](https://rishisaar.com/en/sanwaliya-seth-temple-rajasthan-history/) agrees on P978+M5X. Use a separate regional frame covering at least 8 km north–south. Distances are straight lines. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Google, Esri and Apple imagery remain proprietary. No imagery is bundled.

## Scale and silhouette
Approximate horizontal dimensions from north-up Google satellite at zoom 19, about 0.271 m per pixel at this latitude. Allow for roof overhangs, displaced peaks, shadows and uncertain boundaries. These are visual ranges for review.

|Element|Plan estimate|Vertical evidence|
|---|---|---|
|Garden enclosure including western court|160–175 × 100–110 m|Low domed galleries. Wall height unknown|
|Whole axial group including front steps|80–95 × 25–35 m|West tower dominates|
|Main shikhar zone|20–26 m across|Very rough 32–46 m to kalash, excluding flag|
|Central mandap|Octagonal roof about 12 m across|Very rough 14–22 m to crown|
|East gate zone beyond garden|15–20 × 40–55 m including wings|Gate height unknown|
|West end through outer gate|225–245 m|Level changes unknown|

Height estimates use photo 1's roughly 1.5–1.8 tower height to visible tower width and the hall's roughly half-height profile in photos 2–3. Perspective and the hidden tower base make these weak estimates. No reliable vertical scale exists for the wall or gate. Keep both open. Read the central polygonal roof separately from the projecting stepped porch. Preserve the small flanking towers, horizontal cornices and gold caps before resolving carving.

## Material decisions
- **Tower, flanking spires and mandap** — pale buff to blush carved stone with deeper peach in recesses. Use a fine matte sandstone appearance provisionally. Day views do not establish geology or a uniform pink finish.
- **Steps and pale paving** — off-white to light grey slabs, subtle satin highlights. Marble is plausible but unverified. Keep the central lawn green, with pale side paths and silver-grey rails.
- **Pavilions and galleries** — warm pale stone, shallow shadows beneath the domes. Gate stone unresolved. Gold-tone finials and saffron/red flag fabric are visible. No assertion about metal purity.
- Original materials only. Blank signage, no figures, deities, crowds or vehicles. The sanctum ends at a doorway with warm light only.

## Lighting decision
Use photo 9 for the amber and cyan combination if approved. Photos 4–14 show several states in one published series. Colour changes are plausible but their timing is unknown. The high mast is visible by day. Treat bright edges as reflected wash unless individual fixtures can be resolved. Gate → walls → tower and the golden doorway are film directions. No measured lux, colour temperature or switching schedule is available.

## Reference board
[Incredible India gallery](https://www.incredibleindia.gov.in/en/rajasthan/chittorgarh/sanwaliya-ji-temple) • 1–3 undated. [Local Guides Connect](https://www.localguidesconnect.com/t/a-spiritual-journey-to-sanwaliya-seth-temple-chittaurgarh/499465) • 4–14 published 26 Dec 2025, capture dates unknown. Wikimedia Commons • 15–16 dated 2 Sep 2017, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Tripadvisor](https://www.tripadvisor.com/Attraction_Review-g297670-d3704925-Reviews-Sanwaria_Seth_Temple-Rajsamand_Rajsamand_District_Rajasthan.html) • 17 undated. No reuse licence identified for other photos. Links for inspection only.

- [1 · Incredible India](https://s7ap1.scene7.com/is/image/incredibleindia/sanwaliya-ji-temple-chittorgarh-rajasthan-2-attr-hero?qlt=82&ts=1727352853245) — Axial lawn, paired open pavilions and layered entrance arches.
- [2 · Incredible India](https://s7ap1.scene7.com/is/image/incredibleindia/sanwaliya-ji-temple-chittorgarh-rajasthan-3-attr-hero?qlt=82&ts=1727352858846) — Side view separates the stepped hall roofs from the tapering tower.
- [3 · Incredible India](https://s7ap1.scene7.com/is/image/incredibleindia/1-sanwaliya-seth-temple-chittorgarh-rajasthan-attr-hero?qlt=82&ts=1727352857615) — Oblique garden view shows the high mast, satellite spires and low perimeter.
- [4 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/original/4X/0/9/4/094b2ed41eda97a63da67764b7fd4a7c06814b4f.jpeg) — Red tower and front, separated by cyan accents.
- [5 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/6/5/2/652888c0ac9f72a3dda02e4969f1339282417d86_2_375x500.jpeg) — Blue wash across the elevation, gold finial above.
- [6 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/f/6/d/f6d00ea516042cc9c45244d9e571a77d2c3b5802_2_666x500.jpeg) — Cyan light under the repeated perimeter domes.
- [7 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/4/c/4/4c4f47fb8b59e717bd3de4663adda8c69e470532_2_375x500.jpeg) — Red rear elevation with illuminated gold caps.
- [8 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/1/8/8/1884b5c4d16bbc7183d2b81dc1fb5daa202ba8ed_2_375x500.jpeg) — Pink focal mass across the dark garden.
- [9 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/c/c/4/cc4cb17c27c3d5be6ff6e09ecca01431ab4aeb3f_2_375x500.jpeg) — Amber tower and hall against blue galleries.
- [10 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/4/c/7/4c751f5f47d874a23cf0dc006d3337ecaaa1ed63_2_666x500.jpeg) — Side view locates the warm wash relative to the court railings.
- [11 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/1/9/5/195b0d02c41286349fa4b9a52cf9d5166aae69f5_2_666x500.jpeg) — Cyan grazing light across mouldings and shadowed shrubs.
- [12 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/7/6/3/7633c58013f9116405c818a1421405b48371155d_2_666x500.jpeg) — Perimeter rhythm with white point lights at the bays.
- [13 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/0/7/9/079015399fd5dd70f3744e34e9d648903598e332_2_375x500.jpeg) — Red side lighting leaves the projecting eaves dark.
- [14 · NikhilBhati](https://d34vm3j4h7f97z.cloudfront.net/optimized/4X/4/0/f/40f61368260b0fc982585c015a68713eaec4c74a_2_375x500.jpeg) — Twilight sky behind a cool arcade and mast.
- [15 · Sohansohan1987](https://commons.wikimedia.org/wiki/File:SANWARIYA_SETH_JI_TEMPLE_CHITTORGARH_2.jpg) — Elevated night view shows a bright amber gateway and perimeter. Historical only.
- [16 · Sohansohan1987](https://commons.wikimedia.org/wiki/File:SANWARIYA_SETH_JI_TEMPLE_CHITTORGARH.jpg) — Red hall with bright eaves and coloured overhead sources. Historical only.
- [17 · Tripadvisor](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/32/5e/2f/5e/caption.jpg?w=1200&h=1200&s=1) — Blue tower, green roof and pink lower band. Listing geography conflicts, comparison only.

## Remaining unknowns and access limits
[Google Earth](https://earth.google.com/web/@24.66118,74.4016653,0a,500d,35y,0h,45t,0r) returned its web app without usable 3D geometry. Esri high zoom had no coverage. Google satellite and map views were inspected. YouTube blocked playback and thumbnails for the [aerial clip](https://www.youtube.com/watch?v=-TRX1kaNjaA) and [Janmashtami show](https://www.youtube.com/watch?v=FbTMTrEx6fQ). Neither was used as visual evidence. The elevated Commons view is older. No dated 2026 daytime set or authoritative current board elevation was verified. A festival display cannot establish routine lighting.

Before fixing proportions, check a recent oblique flight or measured elevation for the tower, hall, gate and wall. Confirm roof counts, any temporary scaffolding, gate openings, plinth rises, side access, paving, stone types, permanent edge lights, gate colours and routine night settings. Satellite capture date is unknown. No assumption of a complete 2026 survey.


## Arrival study • Checkpoint 2 supplement
See [local roads](reference/context/arrival.svg) and [gate study](reference/context/entry.svg). P is OSM 1228404879, centred at approximately 24.66363 N, 74.40203 E. Straight distances from P are 274 m to the worship pin, 320 m to the proposed gate and 341 m to the circle. Road 905735644 is about 6.55 km from the Bagund junction to the circle. Road 905735647 measures about 645 m from the east side of the circle to the point opposite the model gate. Neither constitutes confirmed visitor routing. The 2023 capacity tag of 200 is historical. The [New Year 2026 event map](https://www.instagram.com/p/DS5qdr-k2DU/) is a reference link only. No licence identified.

Open model/arrival.blend for the terrain, parking study layer, roads and the review cameras. To regenerate run access.py then drape.py in Blender from model/ after review.py. The parking overlay is raised 35 cm for visibility. The four additional 1200 × 800 review images use 3 Cycles samples. East gate G to garden opening A is 62 m. A to top step S is approximately 69 m. S to T is approximately 57 m. These are model dimensions. The forecourt, missing side connections, land between parking and gate and queue routes require further evidence.
## R27 (21 Dec 2026, branch r25-review-pins only, not on main or the live site)
Architect review v2 changes:
- Queue corridor south of the canopies is now raised bridges: decks 5 m up on paired piers every 7 m, parapets, slate-blue ribbed roof, open underneath, ramps at both ends (approach.py `deck()`).
- Ground and far fields are dusty tan and ochre strips, not lawn (app.js, town.py).
- Toran Dwar: pale pink stone, cusped arches, carved crest discs, bollards on both sides, concrete forecourt apron.
- Walls 2.6 m grey-white with coping and pilasters; new north parking wall with two gate openings; gates have no loose leaves; broken r22 wall pieces in the east field removed.
- South road dead-end joined (R_sw); market cut by four north-south shop lanes with awnings; hotel frontage south of the Toran road.
- Shed and counter roofs coloured, walls neutral; barrel-vault striped shed east of the bridges with a tree line; bus yard dusty with a shelter.
- Window bands on large blocks. Asset versions ?r38.

## R28 (25 Dec 2026)
Compared with public Google Maps and web photographs and one photograph from the owner. They were viewed for reference only and none is in the repository.
- Parikrama: the solid blocks round the sanctum (GLB ids 39-43, 1295, 1501) are hidden and rebuilt hollow in `inner.js`. A 2.8 m wide corridor runs from the mandap round the back of the Garbhagriha and out the other side. The outside path is removed. **Estimated:** corridor width, height, wall finish and lamps; no photograph of it was found.
- Garbhagriha front: silver cladding, embossed lotus door panels and a silver counter. The earlier simplified figures on the portal were removed. The deity image is unchanged.
- Mandap: gold cusped arches and sleeves over carved pink pillars, white marble floor, brass railings, as photographed.
- Shikhar: narrows on a curve, attached spires, stone disc and larger gold crowns. Spire counts and heights are estimated.
- Yashoda Vihar: front on the south, facing the temple's short side exit gate across the plaza (corrected by the owner), after his photograph. Other sides are partly inferred.
- Nand Niketan: yellow galleries and red pierced parapets. The gateway is placed on the long south side; which side it is on in reality is not verified.
- New Dharamshala: cream floors, brown bands, open ground floor, on the measured ring.
- Toran Dwar: taller, carved piers, winged crests. The figure relief of the real crest is left as a lotus.
- Roads: cast concrete slabs with joints, broom marks, cracks, wheel tracks and dusty edges. Painted lane lines removed.
- Viewpoint menu: indexes had been wrong since R25 and are corrected.
- `artwork/model/rework28.py` removes the replaced boxes from `town.json`; run it after `town.py`. Asset versions ?r40.
- Town (second pass, 25 Dec): the invented houses, lanes and fields are gone. 1,245 buildings and the streets come from Overture Maps open data (`reference/context/town28_open.json`), shifted by (-4, +4) m to match the measured dharamshalas. Greenery, bare ground and 1,855 trees follow satellite views as broad classes (`land28.json`, `web/land.png`, `web/trees.json`). Added: the canal and its covered part, the northern drain, the southern stream and pond, the water show amphitheatre, the tent hall by the pond, the real bus stand. Generator: `town28.py`, after `town.py` and `rework28.py`. **Estimated:** all heights, storeys, wall colours, doors and windows, and the amphitheatre's tiers.

## R29 (25 Dec 2026)
From the owner's answers on eight map sections. His word wins over the satellite view, which shows many temporary covers.
- Position: the temple moved 11.5 m north and 3 m west relative to the town (satellite comparison of four campus corners and the main axis). The real campus is about 8 % longer east to west than the model; R30 corrects the gate.
- Roads: continuous carriageways with joints, dusty edges and real junctions, 7 cm above the ground. Removed: invented houses, the old curved path and yard slabs (GLB ids 2475-2493, 2495-2498) that lay over the roads. Added: the main road north of the New Dharamshala. The lane inside the south boundary wall is gone.
- The dark strip between parking and market is a two-way road, not a canal. Removed as temporary: queue bridges and dark roofs, market cloths, the white canopy at the west parking, blue roofs. The approach is two ground-level roads with plants between; the white curved canopies stay.
- Market: three long rows with shops on both sides. New Bhojanshala with its gate on the Toran road. Public facilities in the middle of the parking shops. Nand Niketan's gate and shops on the west. New Dharamshala entrance on the north, garden courts, campus walls.
- A vehicle road behind and south of the temple; brighter 2-3 floor houses; paver blocks at VIP and west parking, with grass in part; parking wall with a small gate; green plot; two-wheeler parking.
- **Estimated:** Bhojanshala height and front, house heights, colours and windows, amphitheatre tiers, road widths, small lanes missing from open map data.
- Asset versions ?r41.

## R30 (25 Dec 2026)
Compared with public photographs (viewed only, none stored) after the owner said the temple's second floor is not its real height.
- Upper storey: in side photographs the wings and rear mandap have a second storey about 1.2-1.3 times the ground storey, and the front mandap about 0.65-0.7. The model had 3.3 m everywhere; it is now 7.6 m on the wings and rear mandap and 4.3 m on the front mandap, with a wall where the two roofs meet. The two side spires stand 3.2 m higher. The main shikhar keeps its height. Heights come from photo proportions, not a survey: allow about 10-15 %.
- Main gate: 13 m further out, with a longer covered way, as on the satellite view. The canopies stop short of the gate stairs. The e-rides stand is now south of the gate.
- New Bhojanshala: pink front, maroon band and name board after a public photograph. Its height is still an estimate.
