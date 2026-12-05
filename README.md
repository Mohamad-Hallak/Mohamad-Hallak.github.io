# Mohamad Hallak: academic website

A static personal website (HTML, CSS and JavaScript only, no build step) for GitHub Pages.

## Publish on GitHub Pages

1. Create a new **public** repository named exactly `Mohamad-Hallak.github.io`.
2. Upload every file in this folder to the repository root (on GitHub: *Add file → Upload files*,
   drag the contents in, then *Commit changes*).
3. Open *Settings → Pages*. Under *Build and deployment* choose *Deploy from a branch*,
   branch `main`, folder `/ (root)`, then *Save*.
4. After one or two minutes the site is live at `https://mohamad-hallak.github.io`.

## Files

| Path | Purpose |
|---|---|
| `index.html` | All page text: biography, research, experience, education |
| `assets/style.css` | Design (colours, fonts, layout) |
| `assets/main.js` | Builds the conference list and the searchable course list |
| `data/Courses_Details.xlsx`, `data/Conferences_Details.xlsx` | Your source spreadsheets |
| `data/data.js` | Generated from the spreadsheets; read by the page |
| `scripts/build_data.py` | Regenerates `data/data.js` |
| `.nojekyll` | Tells GitHub to serve the files as they are |

## Add a new course or conference

1. Add a row to the Excel file in `data/` (keep the same columns).
2. Run, from the repository folder:
   ```
   pip install pandas openpyxl
   python scripts/build_data.py
   ```
3. Commit and push `data/data.js` and the Excel file.

Courses are placed in themes by keywords. If one lands in the wrong theme, add it to `OVERRIDES`
in `scripts/build_data.py`. To mark a course as *Selected* on the page, add part of its name to `FEATURED`.

## Before publishing: items to complete in `index.html`

Search the file for `<!--` to find each placeholder.

- **Photo:** add a square professional photo as `assets/profile.jpg` (initials appear until then).
- **Publications:** add the journal, year and DOI link for both papers.
- **Datasets:** add the Mendeley Data link for the Artificial Handwritten Dataset.
- **Profiles:** add Google Scholar, ORCID and GitHub links once you have them.
- **CV:** upload a public CV as `assets/Mohamad_Hallak_CV.pdf` and uncomment its button.
  Remove phone numbers and referees' contact details from that version, because the site is public.
- **PhD status:** if the degree has been awarded, change "Doctoral Researcher" in the header to "Ph.D. in Statistics".
