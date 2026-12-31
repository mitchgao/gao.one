# 高 · GAO · Simply Us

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

- Move the active traveler to explore. Places and Journal selections start a walk that you can redirect or cancel with manual movement. Click or tap open scenery to walk or crawl to the star on the ground. Tap again to redirect. A/D and the arrow keys move the active traveler, Space jumps and E activates a nearby object.
- During normal gameplay, scrolling and swiping vertically leave the time unchanged. Open settings for the time slider, three-hour step and playback controls. Choose **NYC time** in the menu to resume local time, season and weather.
- Choose **Imperial** (°F and mph, the default) or **Metric** (°C and km/h) below the weather report. The browser remembers the unit preference locally when storage is available. Only displayed readings change.
- Tap family members, the mill, lantern, vehicles, harbor bell, balloon and treehouse to see each reaction. The cottage also has a door, a clock that cycles through the day, a chimney that makes smoke rings and a telescope that reveals a constellation. Switch on all four downstairs windows to light the garland.
- At the garage, tap the Model X for doors and lights or the Model Y to flash its lights. Choose **Drive X** or **Drive Y** for a lap along the river. **Park** or Escape returns early. Reduced motion keeps the camera at the garage for a short drive.
- Choose **Skyline** in settings for a closer look at 18 New York landmarks. Drag horizontally, tap a building or use the left and right arrow keys. In Skyline only, scroll vertically or swipe up and down to preview different times. Leaving the tour restores the previous clock setting. Tap the name or press Escape to return home. The panorama compresses geography to fit the scene. At dusk the Empire State Building lights up according to the scene clock, without a live feed of special event colors.
- Choose clear weather and daytime to see the kayaks and sailboat. After dark, watch for the torch, aircraft lights and blinking channel markers.
- Play or pause **Hudson Pinwheel**, the original instrumental theme, with the speaker button in **World settings**. Web screens also keep the map button in the header. Playback requires a gesture. The offline cache includes the looping MP3. Reduced motion follows the system preference.

## Rendering and extension points

- `src/world/sky.ts` runs a Three.js orthographic shader for clouds, light, stars and water. `manhattan.ts` draws seeded facade and window textures shared by the skyline and reflections. The WebGL and Canvas paths share the same time and weather lighting model for the buildings and their reflections.
- `src/world/landmarks.ts` pairs the tour stops with their illustrated buildings and bridges. Keep entries in shoreline order so the arrows follow the view.
- `src/world/harbor.ts` draws simulated traffic. Daylight, cloud cover, wind and temperature control recreation on the river. The ferry runs around the clock. Fog and high winds hide the helicopter.
- `src/world/stage.ts` shares a world coordinate system with the controls. It caches procedurally drawn scenery at the active resolution and discards offscreen tiles. `garden.ts`, `house.ts` and `discover.ts` draw foreground objects and moving parts. Spring buds and summer flowers give way to autumn grasses and winter seed heads. Snow covers the beds and eaves without changing the season of the trees.
- `src/travelers.js` renders generated SVG limbs and behavior for the definitions in `src/roster/index.ts`. Portrait art and articulated limbs live in `src/roster/art.ts`. Motion profiles and two-link leg geometry live in `src/roster/motion.ts`. The stride follows travel distance. Jump compression, tuck and recovery follow the physics body. A carried child references another actor by ID. Growth uses broad calendar stages. Keep private names and dates out of the repository and site.
- `src/vehicles.js` assembles vector panels, wheels and wipers using a shared axle projection. `src/cars.js` controls both Falcon Wing hinges, lighting and the Juniper flash sequence. `src/drive.js` tracks the loop, tunnel transition and wheel rotation.
- `src/content.js` contains English and Chinese labels. Update the local Chinese font subsets when adding glyphs. Font licenses are in `public/fonts`.

## Data and deployment

Weather comes from [Open-Meteo](https://open-meteo.com/) using fixed public NYC coordinates. A visible tab checks for updates every 15 minutes. A recent reading may be reused for up to an hour on errors. Offline mode uses simulated conditions. The site does not request device location.

`npm test` checks movement, content, saves, skills, equipment, weather, growth and driving. `npm run test:browser` builds the site, starts a temporary preview and exercises the controls in local Chrome using Playwright. Set `BROWSER_CHANNEL=chromium` to use an installed Playwright Chromium browser. Test screenshots stay under `.preview/`.

`npm run build` type-checks the TypeScript renderer and builds `dist/`. The Pages workflow publishes that directory on pushes to main or master, or on manual dispatch. The domain is copied from `public/CNAME`.

## Phase 2.5 play guide

Read [PROJECT.md](PROJECT.md) for scope, decisions, release status and remaining phases. [CHANGELOG.md](CHANGELOG.md) mirrors the GitHub releases. Hudson is the whole playable world. Only the selected traveler moves. Switch back to resume where you left each walker. One pet follows the active traveler. Little Bro crawls independently and starts walking in 2028. Open Travelers and choose Rename to set a local nickname. Use default restores the localized name. Saves use stable roster IDs across name and growth changes.

The first welcome introduces the family in English or Chinese. Move, jump or choose Skip to dismiss it. Choose **高 → Our Family** to replay it, choose a companion or return to the cottage. The pet and welcome status stay in this browser. Resetting progress clears both. A bird flies ahead at its own height, a dog trots behind and a cat pauses before catching up. Jumping never lifts a pet.

Tap a traveler to switch and greet them. Tap again or press **T** for another line. The original discovery effects still play. When the family rests, weather, time, nearby cars and the distance between the brothers can trigger conversation.

| Traveler | Movement and role | Z | X | C | Starter pin |
| --- | --- | --- | --- | --- | --- |
| Dad | Long stride, hold Jump to glide | Paper plane | Updraft | Tailwind | Sky (+15 MP) |
| Big Bro | Sprint and double jump with a forward flip | Sky kite | Quickstep | High vault | Wind (+40 speed) |
| Mom | Light stride, healing and MP support | Bloom | Spring breeze | Golden pollen | Rose (+25 HP) |
| Little Bro | Crawling and hops, later high jumps and gliding | Wish | Comet | Moonlight | Wish (+45 jump) |

| Action | Keyboard | Touch |
| --- | --- | --- |
| Walk, jump, crouch | A/D or ←/→, Space or Alt, ↓ | Tap open scenery or hold a direction to move. Tap Jump to jump. The down arrow crouches |
| Use nearby object or departure | F, E or ↑ | Tap the object or use ↑ |
| Climb or drop on compatible terrain | ↑/↓, ↓ + jump | Same D-pad combinations |
| Travelers panel | P | Tap the portrait in the upper left |
| Select traveler | Tab from the scene, 1–4 for roster positions | Tap a traveler in the scene or panel |
| Talk | T | Tap the active traveler |
| Cast a skill | Z, X or C | Travelers → Skills → Cast |
| World map | M or the header button | Settings → World map |
| Settings and exit | Esc closes a dialog, stops a drive or leaves the skyline. Otherwise it opens settings | Menu, close button, Park or the skyline title |

Shift+Tab enters native keyboard focus traversal from the scene. Tab navigates focused controls, Enter activates them. In **World settings**, **Touch controls** remembers Auto, On or Off. Auto follows a coarse pointer or a viewport up to 800 CSS pixels wide. Watch-sized views below 320 × 300 on either axis keep direct scene taps without covering the world with the pad. Use the settings clock when touch controls are active. The movement pad keeps the D-pad and Jump. Open the portrait for other actions. Double taps should leave the page scale unchanged. For a larger view, rotate the device or choose **Share → Add to Home Screen** and launch from the icon.

**Skills** cost MP and grant 10 XP per successful cast. MP regenerates during play. Each 100 XP grants a level, a skill point and full HP and MP. Use ↑ to upgrade a skill through rank 3. Reset ranks returns the points for that traveler. High falls cost 10 HP. At zero HP the party recovers at home.

**Closet** opens when you tap the upper-left portrait or press P. Pick a traveler, then select any of the ten slots around the preview. Try several pieces together, flip the figure or preview walking and crawling. **Wear outfit** saves the look. **Undo** restores the saved outfit. **Reset outfit** previews the original clothes. Switching travelers or closing the panel discards unsaved changes. Everyone can wear the same style.

**Gear** groups four pins and eight other items into eight equipment slots. Remove an item before giving it to another traveler. Swapping shoes replaces the old bonus immediately. Gear changes stats independently of closet choices. Pins are also visible on the character.

**Journey** tracks the three river spirits on a map. Meet each once for 25 XP. Saves include the selected traveler, levels, ranks, HP, MP, equipment and quest progress. Timed bonuses and cooldowns last for the current session. Reload a stale tab before continuing after a save changes elsewhere.

Open **Little Lights / 拾光** in settings to see eleven discoveries. Choose an entry to go to its location. Try the four travelers, windmill, house lantern, both cars, bell, balloon and treehouse. Collecting all eleven unlocks the lantern display. Settings can reset local progress after confirmation.

## Engine and content guide

Dialogue scripts live in `src/roster/lines.ts`. Use stable speaker IDs and pairs of English and Chinese lines. `src/engine/dialogue.ts` chooses lines and context independently of the UI. For another companion, add a species and follow behavior in `src/pets/motion.ts`, a painter in `src/pets/art.ts` and a localized description in the family panel. The renderer receives a pet pose and never needs the traveler's jump height.

`src/main.js` starts a versioned save and dynamically loads the Hudson definition and scene. `src/engine/` owns the fixed 60 Hz simulation, interpolation between physics steps for each display frame, movement, camera, input, content validation, loading, travel and saves. `src/maps/river.js` connects those systems to the existing Hudson painters. `src/ui/` owns the settings, time controls, discoveries, touch layout, map and audio. No new game framework or server is needed.

Content contracts are in [schema.ts](src/engine/schema.ts). Each bilingual value is an English/Chinese pair. Use stable IDs, retain old save IDs, and keep drawing code procedural. All content examples below are documentation only. The tests include complete runnable schema examples in [engine.test.js](tests/engine.test.js) and [indoor.ts](tests/fixtures/indoor.ts). Production does not import the test directory.

### A map

1. After a map has been approved, add a module exporting a default `MapDefinition`. Define bounds, gravity, spawn points, interactions, anchors, region and layers. Coordinates are world units with positive Y up. Hudson converts its existing Canvas offsets locally. A static solid or sloped surface must support every spawn. Lifts use seconds for a round trip, conveyors use units per second.
2. Supply each procedural layer with a `paint(ctx, frame)` function. `layers.ts` handles viewport scale, camera parallax, local hour, and the bird. A factor of 0 fixes a layer to the view and 1 follows the foreground. The original Hudson sky and bank use their own renderer. Set artificial lighting and disable weather indoors.
3. Add metadata and `load: () => import('./your-map.ts').then(m => m.default)` to the registry in `src/maps/index.ts`. Keep drawing code inside that lazy module. Declare an accessible arrival and departure in the graph. Run `validateWorld` on every shipped definition and update the explicit Hudson-only scope assertion **only** when scope changes.

A hypothetical grocery would use these fields from the type-checked indoor example. The test's empty painter only exercises the contract.

```ts
const indoor = {
  indoor: true, lighting: 'artificial', weather: false,
  platforms: [
    { id: 'floor', kind: 'solid', x: 0, end: 800, y: 0 },
    { id: 'upstairs', kind: 'one-way', x: 300, end: 800, y: 160 },
    { id: 'elevator', kind: 'solid', x: 200, end: 300, y: 0,
      lift: { rise: 160, period: 8 } },
    { id: 'escalator', kind: 'slope', x: 0, end: 200, y: 0, endY: 160, conveyor: 35 }
  ],
  spawns: { entry: { x: 420, y: 0 } },
  npcs: [{ id: 'clerk', x: 590, y: 160, label: ['Clerk', '店员'], dialogue: [['Hello', '你好']] }],
  portals: [{ id: 'return', x: 430, y: 0, target: 'hudson', spawn: 'home', label: ['Return', '返回'] }]
} satisfies Partial<MapDefinition>
```

### A connection

1. Add a station, gate or dock to the source's interactables, or declare a portal with the same target and spawn as its edge. Give the target a stable spawn. A station can have multiple departures.
2. Add a `MapConnection` in `src/maps/index.ts`. For round trips create two bidirectional edges with reciprocal `reverse` IDs, matching modes and opposite endpoints. Use one-way edges for independent routes. Modes are free strings. Supply an icon, bilingual label, transition style and duration. Reuse the loading presentation or declare future art, sound and ride hooks.
3. Use optional `fare`, `unlock` requirements or `schedule` in departure-local time. Weekdays start with Sunday 0. Hour intervals include the start and exclude the end. Fast travel defaults off. The map displays the shortest available route in hops. Interact at the departure to travel. Check [network.ts](tests/fixtures/network.ts) for a tested round trip with an actual dynamic import.

```ts
const example: MapConnection = {
  id: 'out', name: ['Ferry to Manhattan', '渡轮去曼哈顿'],
  from: 'hudson', departure: 'dock', to: 'manhattan', spawn: 'pier',
  mode: 'ferry', icon: '⛴', direction: 'bidirectional', reverse: 'back',
  schedule: { hours: [7, 20] }, unlock: { item: 'ticket' },
  durationMs: 1200, transition: { style: 'fade' }
}
```

The following network is an illustration only. Every proposed destination is future content. No placeholder nodes, loaders or routes are registered.

| From | To | Possible modes |
| --- | --- | --- |
| Hudson | Manhattan and back | Ferry, PATH, bus |
| Hudson | Grocery, school, office | Walk, bus, bike |
| Hudson | Airport | Drive with the existing vehicle sequence |
| Airport | China | Flight with boarding and arrival, Asia/Shanghai and zh-CN on arrival |
| China | Further destinations | Train, subway, flight |

### A character, skill, item or holiday

These examples use the constructors in `src/engine/registry.ts`. See `src/roster/kits.ts` for the shipped abilities and pins, `src/engine/party.ts` for progression and `src/ui/party.js` for the panel.

1. **Character** — export a `CharacterDefinition` from a file in `src/roster/`. Reference the shared portrait, choose appearance, poses, stats, action and skills. Add it to `cast` in `index.ts` and verify the layout and growth tests. A zero-height stage requires a walking carrier. Use a codename and broad year stages only.
2. **Skill** — export a `SkillDefinition`, register with `skills([...])` and append its ID to the character's skill list. Bind an effect implementation, set cooldown and cast time in seconds, and test cost, failure and upgrade tiers. The panel displays the active kit.
3. **Item** — export an `ItemDefinition`, register with `items([...])` and associate its ID with a drop, shop or reward. Test the SVG painter at each scale and pose. The shared bag supports personal pins with visible layers and stat effects. Add field gear to `supplies` in `src/roster/kits.ts`. Add cosmetic styles in `src/roster/wardrobe.ts` and check their placement in `src/roster/art.ts` and `src/roster/dress.ts`.
4. **Holiday** — export a `HolidayDefinition`, register a dynamic import with `holidays({ id: loader })`, then test its dates, priority and anchor names. The Phase 5 calendar will evaluate local dates, fixed or lunar month/day, nth weekday or explicit year tables. The window is inclusive with day offsets around the date. Higher priority decorates while overlapping greetings and quests may coexist. The planned preview is **Settings → Holiday mode → On → holiday**. Auto will follow real time, Off will suppress themes. This menu is planned for Phase 5.

```ts
const guest = { ...cast[0], id: 'guest', name: ['Guest', '旅客'], coat: '#377667' } satisfies CharacterDefinition
const common = { name: ['Breeze', '微风'], description: ['A little wind', '一阵风'], icon: 'M2 9h15' } as const
const breeze: SkillDefinition = { ...common, id: 'breeze', key: 'z', cooldown: 2, cost: 4,
  castTime: 0.3, effect: 'dash', params: { distance: 80 }, tiers: [] }
const cap: ItemDefinition = { ...common, id: 'cap', category: 'hat', source: 'shop',
  rarity: 'common', stackable: false, price: 4, stats: {}, flags: [],
  layer: () => '<path fill="#377667" d="M45 20Q80 -20 115 20Z"/>' }
const festival: HolidayDefinition = { id: 'spring', name: ['Spring Festival', '春节'],
  rule: { type: 'lunar', month: 1, day: 1 }, window: [-1, 14], priority: 90,
  theme: 'spring', decorations: { door: 'lantern' }, outfits: {}, interactions: [],
  quests: [], items: [], greetings: [['Happy New Year', '新春快乐']] }
```

## Performance, privacy and release checks

- Keep initial JS below 350 KB gzip and each additional map below 80 KB gzip. Run `npm test` and `npm run test:browser`. The latter checks shipped JS size and fixture exclusion, captures phone/tablet screenshots, sends concurrent touch points, tests offline reload and uses an isolated Vite registry for actual portal travel. Open `/?debug=1` for FPS and player coordinates. Measure on hardware before claiming sustained mobile performance.
- Preserve the roughly nine-million-pixel limit per scene surface, capped pixel density, pooled atmospheric particles, tile cache and hidden-tab suspension. Rebuild `public/fonts/{lx,ms}.woff2` with pyftsubset from the licensed WenKai and Ma Shan Zheng sources when Chinese glyphs change.
- GitHub Pages serves only `dist/`. The build emits a service worker that caches the landing shell including the original music after the first successful online install. Online navigation checks the network first. An offline return needs a browser that retains site storage. No device location or personal event data. Keep GA4 page views only and the existing Open-Meteo request.
- `package.json` is the only release version source. Use MAJOR for a new generation, breaking saves or engine overhaul, MINOR for features or content and PATCH for corrections, balance, polish or dependencies. Use `npm version <version> --no-git-tag-version`, update PROJECT and CHANGELOG in the same commit, then test and merge to main. Vite embeds the tag and seven-character CI SHA, with `dev` locally. Tap the version in settings for the SHA.
- Wait for Pages success and verify the live build. Only then use `git tag -a vX.Y.Z <deployed-sha> -m "vX.Y.Z"`, push that tag and publish the bilingual GitHub Release. Mark beta releases as prereleases. Never replace a tag. Fix a failed deployment forward with a new patch. Save schema versions are independent. Document migrations in the release notes.
