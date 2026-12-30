# 髙 · gao.one

A bilingual illustrated family story on the Hudson. Scroll through the panorama or select a chapter from the menu. The driveway has separate stops for the Falcon Wing doors and the Juniper lights.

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
- `src/main.js` controls camera stops, language and scroll progress. Each landscape has a matching aspect ratio. The daytime panorama stays in place behind the family portraits. The last illustration is the full night scene.
- `src/cars.js` draws the Model X and drives its two articulated door panels. `src/juniper.svg` contains the Model Y illustration. Both share the lighting control.
- Use the menu to switch motion on or off. The initial setting respects the system reduced motion preference.
