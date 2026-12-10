# ECON 321 – Chapter 14 Shocks Practice

A small website that walks students through the two long examples from the
Chapter 14 slides (52–66): **shocks affecting the asset market** and **shocks
affecting the goods market**. For each graph students read the scenario, pick
the line that shifts, drag the new line into place, and choose its label. Wrong
answers get **Try again**; right answers get **Niccceeee**. At the end they enter
their name and comments and click **Submit**, which adds a row to your Google Sheet.

| File | What it is |
|---|---|
| `index.html` | The page (this is the link you send students) |
| `stages.js` | All scenario text, graphs, line positions and label choices |
| `app.js` | Page logic: line picking, dragging, labels, popups, submit |
| `lib.js` | Math labels and line geometry |
| `config.js` | Holds the Google Apps Script Web App URL |
| `style.css` | Styling (colors match the slide theme) |
| `apps-script/Code.gs` | Code that goes in the Google Sheet to collect submissions |

## What gets saved
One row per submission on the **Submissions** tab: **Timestamp**, **Name**,
**Comments & Feedback**. Nothing else is sent.

## Setup

### Step 1: Create the GitHub repository
github.com/new → name it `econ321-shocks` → **Public** → leave "Add a README"
unchecked → **Create repository**. On the new repo page click
**uploading an existing file**, drag in every file from this folder (including the
`apps-script` folder), and click **Commit changes**.

### Step 2: Turn on GitHub Pages
In the repo: **Settings → Pages** → Source = **Deploy from a branch**, Branch =
**main**, folder **/ (root)** → **Save**. After a minute the site is at
`https://mpdelvecchio.github.io/econ321-shocks/`.

### Step 3: Set up the Google Sheet that collects submissions
1. Go to sheets.google.com and create a blank spreadsheet (e.g. "ECON 321 Ch 14 Shocks Practice").
2. **Extensions → Apps Script**. Delete what's in `Code.gs` and paste in the contents of `apps-script/Code.gs`. Click **Save** (💾).
3. Optional: in the function dropdown at the top choose **setup** and click **Run** to create the "Submissions" tab now (it's also created on the first submission).
4. **Deploy → New deployment** → gear icon → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **Authorize access** and allow it (if Google warns the app isn't verified, click *Advanced → Go to (project name)*; it's your own script).
5. Copy the **Web app URL** (ends in `/exec`). Pasting it into a browser tab should show `"ok":true`.

### Step 4: Connect the site to the sheet
In GitHub open `config.js` → pencil icon (Edit) → replace `PASTE_YOUR_WEB_APP_URL_HERE`
with the Web App URL (keep the quotes) → **Commit changes**.

### Step 5: Test, then send
1. Wait a minute for GitHub Pages to update, then open `https://mpdelvecchio.github.io/econ321-shocks/`.
2. Work through it (or jump to the end with `?stage=15`), submit with a test name.
3. Check that a row appears on the "Submissions" tab, then delete the test row.
4. Send students the link: `https://mpdelvecchio.github.io/econ321-shocks/`

## Notes
- **Demo mode** (nothing is saved): add `?demo=1` to the address.
- **Jump to a stage** for previewing: add `?stage=N` (0 = start, 15 = submit page).
- Progress is remembered in the student's browser, so a refresh doesn't restart the activity.
- **If you change `Code.gs` later**, use **Deploy → Manage deployments → ✏️ → Version: New version → Deploy** so the URL stays the same.
- **Editing text or answer choices:** everything is in `stages.js`. Math labels are
  written like `MP_1` (subscript), `S_1^d` (sub and superscript), and `Ybar` (Ȳ).
- Each "place the line" step is either `mode: "dir"` (any shift in the right direction
  counts, then the line snaps to the slide's position) or `mode: "point"` (the line has to
  pass through a specific point, e.g. back through **F** at full employment).
