# Neil Martinez · AI-Powered Marketer & AI Builder

[Visit my portfolio](https://neilangelomartinez.github.io/)

I share my work in performance marketing, creative production and data analysis, along with open-source tools for planning and checking campaigns.

- [UTMKit](https://github.com/neilangelomartinez/utmkit) builds and validates campaign tracking links.
- [Creative Inspector](https://github.com/neilangelomartinez/creative-inspector) checks media files in the browser.

## Run locally

Use a local static server from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit http://127.0.0.1:8000/. The full apps are separate Pages projects served at /utmkit/ and /creative-inspector/ on the public site.

## How it works

The portfolio uses HTML, CSS and JavaScript with no build dependencies. The project demos run locally. A read-only call to the public GitHub Events API finds recent pushes to these projects. The link to my GitHub profile works when the API is unavailable.

The existing GitHub Pages workflow publishes the site from the main branch. To check changes before publishing, test the mobile menu, ad crop controls, UTM preview and guide toggle. Check the keyboard tab order, responsive layout, reduced-motion setting and external links.

## Credits

The Dayoff drink image is an AI-generated example for a fictional campaign. The portrait and professional information belong to Neil Martinez. Manrope and IBM Plex Mono are served locally under their respective [Manrope](assets/fonts/manrope-license.txt) and [Plex](assets/fonts/plex-license.txt) licenses.
