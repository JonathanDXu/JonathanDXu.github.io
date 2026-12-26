# Personal website

Plain HTML, CSS and JavaScript with no build step. Open `index.html` to preview.

- **LinkedIn, GitHub:** `assets/config.js`
- **About photos:** `assets/jonathan-xu.jpg` (square) and `assets/lovett-hall.webp` (banner, set in `style.css`)
- **After changing a CSS or JS file:** raise the `?v=` number on its links in the HTML files, so visitors don’t get an old copy
- **Home page text and projects:** `index.html`; the interactive parts are in `assets/projects.js`
- **Economic data:** refreshed on weekdays by `.github/workflows/update-data.yml`. Run `git pull` before editing, since it may have added a commit
- **Longer project write-up:** copy `projects/_template.html`, then link to it from `index.html`
- **American wealth map:** `projects/wealth-map.html` and `projects/wealth-map-slide.html` are copied from the wealth-map project’s `output/` folder. Rebuild them there instead of editing them here
- **Pens and inks:** `assets/pencase.js` (text and colors), `assets/penart.js` (drawings)
- **Coursework:** `index.html`
- **CV:** edit `cv.html`, open it in a browser, print to PDF (headers and footers off), and save over `assets/Jonathan_Xu_CV.pdf`

## Publish on GitHub Pages

1. Create a public repository named `<your-username>.github.io`.
2. Push these files to its `main` branch.
3. In Settings > Pages, deploy from `main`, folder `/ (root)`.
