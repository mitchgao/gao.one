# 髙 · A Day by the River

A bilingual 2.5D world on the Hudson. The page draws the scenery at runtime. It uses no landscape images, character sprite sheets or downloadable 3D models.

## Local preview

With Node.js 24 and npm installed, run the following commands.

```sh
npm ci
npm run dev
```

The default entrance starts at the house on New York time. The optional `/#us` entrance pans from the pier when motion is enabled. The page reads and removes the fragment. This entrance depends on the redirect preserving the fragment.

## Exploring

- Drag horizontally or use the side arrows to travel. Tap the sky to fly. A/D and the arrow keys move the bird, Space makes it jump and E activates a nearby object.
- Scroll vertically to move through one day, use the slider for a specific time, or press play. Choose **NYC time** in the menu to resume local time, season and weather.
- Tap family members, the mill, lantern, vehicles, harbor bell, balloon and treehouse to collect eleven lights. Tap the star counter for hints. The house door is an extra interaction.
- The sound control starts synthesized river and bird sounds. The motion control overrides the system's reduced motion preference.

## Rendering and extension points

- `src/world/sky.ts` runs a Three.js orthographic shader for clouds, light, stars and water. `manhattan.ts` draws seeded facade and window textures shared by the skyline and reflections. A simpler Canvas path handles browsers without WebGL2.
- `src/world/stage.ts` shares a world coordinate system with the controls. It caches procedurally drawn scenery at the active resolution and discards offscreen tiles. `garden.ts`, `house.ts` and `discover.ts` draw foreground objects and moving parts.
- `src/travelers.js` contains the cast, generated SVG limbs and behavior logic. Add an entry with a unique ID, appearance and action. A carried child references another actor by ID. Growth uses broad calendar stages. Keep private names and dates out of the repository and site.
- `src/vehicles.js` assembles vector panels, wheels and wipers using a shared axle projection. `src/cars.js` controls both Falcon Wing hinges, lighting and the Juniper flash sequence.
- `src/content.js` contains English and Chinese labels, destinations and missions. Update the local Chinese font subsets when adding glyphs. Font licenses are in `public/fonts`.

## Data and deployment

Weather comes from [Open-Meteo](https://open-meteo.com/) using fixed public NYC coordinates. A visible tab checks for updates every 15 minutes. A recent reading may be reused for up to an hour on errors. Offline mode uses simulated conditions. The site does not request device location. Only discovery IDs are stored in local storage.

`npm test` checks weather, growth and vehicle projection. `npm run test:browser` builds the site, starts a temporary preview and exercises the controls in local Chrome using Playwright. Set `BROWSER_CHANNEL=chromium` to use an installed Playwright Chromium browser. Test screenshots stay under `.preview/`.

`npm run build` type-checks the TypeScript renderer and builds `dist/`. The Pages workflow publishes that directory on pushes to main or master, or on manual dispatch. The domain is copied from `public/CNAME`.
