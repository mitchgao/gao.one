# 髙 · gao.one

A bilingual illustrated family story on the Hudson. Scroll through the panorama or select a chapter from the menu. Select the Model X to open or close its Falcon Wing doors. Select the Model Y to flash its headlights. Touch, mouse, Enter, and Space all work. The car controls also appear in the driveway chapter.

## Local preview

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the local address normally for the landscape entrance or append `/#us` for the family entrance. The fragment is removed after it is read. The site does not infer origin from a referrer.

## Publishing

`npm run build` generates a static `dist/`. Use `npm run preview` to check the build locally. The Pages workflow publishes only that directory on pushes to main or master, or via manual dispatch. The custom domain is copied from `public/CNAME`.

## Artwork and privacy

- The web app serves its own fonts, illustrations and vector vehicle layers. There is no analytics script or Tesla connection. Sound is synthesized in the browser after a click.
- The opening family portrait changes in broad calendar eras defined by `currentPortrait` in `src/content.js`. All visits use New York time. The timeline shows imagined family stages. It never needs exact dates, names, or a private data file.
- `src/main.js` controls camera stops, language and scroll progress. Day and night use the same composition. The camera crossfades to a separate courtyard illustration for car close-ups. The album uses small portrait crops over the same panorama.
- `src/model-x.svg` and `src/juniper.svg` are independent vector illustrations. `src/cars.js` attaches both door hinges to the roof and handles taps and light pulses. The scroll position controls framing and leaves the door state alone.
- Use the menu to switch motion on or off. The initial setting respects the system reduced motion preference.

## Display assets

The web exports in `public/hd` use super-resolution from the original illustrated frames. The main background has 3840 and 5760 pixel wide variants. The album files contain just the central 40% of the 3840-pixel frame from 35% of its height down to the bottom. The CSS masks feather the edges.

Chinese text uses local WOFF2 subsets of Ma Shan Zheng for headings and LXGW WenKai for body copy. Both license notices are in `public/fonts`. When adding new Chinese text, include the new characters in both subsets. The `gao.one` wordmark is drawn in `public/wordmark.svg`.
