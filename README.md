# 高 · A Day by the River

A bilingual 2.5D world on the Hudson. The page draws the scenery at runtime. It uses no landscape images, character sprite sheets or downloadable 3D models.

## Local preview

With Node.js 24 and npm installed, run the following commands.

```sh
npm ci
npm run dev
```

The default entrance starts at the house on New York time. Both entrances pair the 高 favicon with the tab title “GAO · Simply Us”. The optional `/#us` entrance pans from the pier when motion is enabled. The page reads and removes the fragment. This entrance depends on the redirect preserving the fragment.

The 高 cottage logo in `public/seal.svg` shares the windmill speed changes and lantern switch with the house. Its four windows brighten after dusk. For a local comparison of the six design options and the previous logo, open `/design/marks/` on the development server. This gallery is excluded from the production build.

## Exploring

- Drag horizontally or use the side arrows to travel. Tap the sky to fly. A/D and the arrow keys move the bird, Space makes it jump and E activates a nearby object.
- Scroll vertically to move through one day. Open settings for the time slider, three-hour step and playback controls. Choose **NYC time** in the menu to resume local time, season and weather.
- Choose **Imperial** (°F and mph, the default) or **Metric** (°C and km/h) below the weather report. The browser remembers the unit preference locally when storage is available. Only displayed readings change.
- Tap family members, the mill, lantern, vehicles, harbor bell, balloon and treehouse to see each reaction. The cottage also has a door, a clock that cycles through the day, a chimney that makes smoke rings and a telescope that reveals a constellation. Switch on all four downstairs windows to light the garland.
- At the garage, tap the Model X for doors and lights or the Model Y to flash its lights. Choose **Drive X** or **Drive Y** for a lap along the river. **Park** or Escape returns early. Reduced motion keeps the camera at the garage for a short drive.
- Choose **Skyline** in settings for a closer look at 18 New York landmarks. Drag, tap a building or use the arrows. Tap the name or press Escape to return home. The panorama compresses geography to fit the scene. At dusk the Empire State Building lights up according to the scene clock, without a live feed of special event colors.
- Choose clear weather and daytime to see the kayaks and sailboat. After dark, watch for the torch, aircraft lights and blinking channel markers.
- Tap the speaker to play or pause **Hudson Pinwheel**, the original instrumental theme. The native player requests the looping MP3 on demand. The motion control overrides the system's reduced motion preference.

## Rendering and extension points

- `src/world/sky.ts` runs a Three.js orthographic shader for clouds, light, stars and water. `manhattan.ts` draws seeded facade and window textures shared by the skyline and reflections. The WebGL and Canvas paths share the same time and weather lighting model for the buildings and their reflections.
- `src/world/landmarks.ts` pairs the tour stops with their illustrated buildings and bridges. Keep entries in shoreline order so the arrows follow the view.
- `src/world/harbor.ts` draws simulated traffic. Daylight, cloud cover, wind and temperature control recreation on the river. The ferry runs around the clock. Fog and high winds hide the helicopter.
- `src/world/stage.ts` shares a world coordinate system with the controls. It caches procedurally drawn scenery at the active resolution and discards offscreen tiles. `garden.ts`, `house.ts` and `discover.ts` draw foreground objects and moving parts. Spring buds and summer flowers give way to autumn grasses and winter seed heads. Snow covers the beds and eaves without changing the season of the trees.
- `src/travelers.js` contains the cast, generated SVG limbs and behavior logic. Add an entry with a unique ID, appearance and action. A carried child references another actor by ID. Growth uses broad calendar stages. Keep private names and dates out of the repository and site.
- `src/vehicles.js` assembles vector panels, wheels and wipers using a shared axle projection. `src/cars.js` controls both Falcon Wing hinges, lighting and the Juniper flash sequence. `src/drive.js` tracks the loop, tunnel transition and wheel rotation.
- `src/content.js` contains English and Chinese labels and destinations. Update the local Chinese font subsets when adding glyphs. Font licenses are in `public/fonts`.

## Data and deployment

Weather comes from [Open-Meteo](https://open-meteo.com/) using fixed public NYC coordinates. A visible tab checks for updates every 15 minutes. A recent reading may be reused for up to an hour on errors. Offline mode uses simulated conditions. The site does not request device location.

`npm test` checks weather, growth, vehicle projection and the driving route. `npm run test:browser` builds the site, starts a temporary preview and exercises the controls in local Chrome using Playwright. Set `BROWSER_CHANNEL=chromium` to use an installed Playwright Chromium browser. Test screenshots stay under `.preview/`.

`npm run build` type-checks the TypeScript renderer and builds `dist/`. The Pages workflow publishes that directory on pushes to main or master, or on manual dispatch. The domain is copied from `public/CNAME`.
