# Jonathan Xu’s personal website

The source for [jonathandxu.github.io](https://jonathandxu.github.io), a site about my economics and statistics work at Rice University, and my fountain pens.

It is plain HTML, CSS and JavaScript with no framework or build step. GitHub Pages publishes it from the `main` branch.

## What’s on the site

- **Projects:** a slideshow of my work, where each slide opens into the question, what I did and the result. The American wealth slide has a playable map.
- **American wealth map:** the full interactive page for *Sixty Years of American Wealth*. Its data, analysis and code are in the [wealth-map repository](https://github.com/JonathanDXu/wealth-map).
- **Economic data:** U.S. inflation, unemployment, GDP growth and the federal funds rate since 2016, from [FRED](https://fred.stlouisfed.org).
- **Coursework and CV:** the CV is a web page, with a PDF version.
- **Pen case and ink shelf:** drawings of my fountain pens and inks. Clicking a pen pulls it out of the case.

## How it is organized

| File | Contents |
|---|---|
| `index.html` | The home page: about, coursework, projects, pens and contact |
| `cv.html` | The CV page, which is also the source of `assets/Jonathan_Xu_CV.pdf` |
| `projects/` | The wealth map pages, which are copies of the wealth-map project’s output, and a template for longer write-ups |
| `assets/style.css` | The styles shared by every page except the map pages |
| `assets/projects.js` | The project slideshow |
| `assets/pencase.js`, `assets/penart.js` | The pen descriptions and colors, and the drawings |
| `assets/config.js` | The LinkedIn and GitHub addresses |
| `assets/econ.js` | The economic data, written by `scripts/update_econ.py` |

A GitHub Actions workflow, `.github/workflows/update-data.yml`, refreshes the economic data on weekdays and commits it when something has changed. Links to the styles and scripts carry a version number (`?v=`), which rises with each change so that browsers load the current copy.
