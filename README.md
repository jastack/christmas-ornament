# A Little Piece of Home

A standalone, mobile-friendly Christmas gift webpage with a colorized 3D viewer based on the V8 childhood home STL. The material layout follows the original house model, and the colors follow the earlier painting guide. The original printable STL is unchanged. This refined web version uses the original V8 material-assigned CAD surfaces, with a break in the eaves across each dormer and slightly projected dormer faces. Ivy resolution has been increased and the original crisp architectural details retained.

## Publish with GitHub Pages

1. Create a GitHub repository (e.g. `little-piece-of-home`).
2. Unzip the downloaded package, then upload **all** the files from its root to the root of the repository. Include the hidden `.nojekyll` file.
3. Commit the files to the `main` branch.
4. In the repository's Settings > Pages, select **Deploy from a branch** under Build and deployment, select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish. Visit the displayed published URL (typically `https://YOUR-USERNAME.github.io/little-piece-of-home/`).
6. Open it on your phone, then generate a QR code pointing to that new GitHub Pages URL. The previous QR code points to the retired ChatGPT-hosted site.

## Files

- `index.html`: page layout and personal message; edit this to change the wording.
- `style.css`: page colors, typography and responsive layout.
- `viewer.js`: dependency-free WebGL 2 viewer, with rotation, pinch zoom, pause and reset.
- `materials.json`: color palette and indexed draw groups; to change a color, update its hex value here.
- `house.mesh.gz`: compressed mobile-ready, indexed V8 mesh (~1.7 MiB).
- `house.mesh`: uncompressed fallback for browsers without gzip decompression support.
- `house-preview.jpg`: actual model render shown while loading or if the device cannot run WebGL.
- `.nojekyll`: tells GitHub Pages to serve the files as-is.

No external JavaScript libraries, accounts, secrets, API calls or build process are required.

To preview locally, run `python3 -m http.server 8000` from this directory and open `http://localhost:8000`. Do not open index.html directly from disk; the browser may block the model load from file://.

The optimized CAD-derived mesh is intended for viewing, not 3D printing. Your original V8 STL is unchanged. When you make this public, anyone with the GitHub Pages URL can view the model; a public repository also exposes the source and assets. The password screen is only a casual privacy barrier: GitHub Pages serves the page and assets publicly, so it can be bypassed by inspecting the site. No street address appears on the page.

## Update your earlier repository

Replace the existing files with the contents of this ZIP, including the new materials.json. Commit and wait for GitHub Pages to redeploy. Your GitHub Pages URL stays the same.
