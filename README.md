# One Day — 2027

A tiny daily accountability app. Four resolutions, one check-in, and a year in pixels.

| Resolution | 2027 goal |
|---|---:|
| Workouts | 150 days |
| Sugar-free | 150 days |
| Korean study | 200 hours |
| Coffee-free | 120 days |

## How it works

- Open **Today** and answer all four questions. Choose 0, 30, 60, 90, or 120 minutes of Korean study, or enter custom minutes.
- Save to see your progress. Each saved date produces one pixel on each of the four year calendars.
- A colored pixel means the goal was met (Korean tracks any positive study time, with darker colors for longer sessions). Gray means you logged but did not meet that goal. A completely blank spot means the day was never logged.
- The date picker lets you save or revise any date from January 1, 2027 through today (Asia/Jakarta). Future dates are locked. A saved entry can be corrected without creating duplicates.
- Progress totals, remaining amounts, goals reached, and the current consecutive logging streak are calculated from saved answers.
- Tap a logged pixel to inspect that day's answers and choose **Edit this check-in** to revise them.

## Publish free on GitHub Pages

1. Create a new repository at <https://github.com/new>. For example, name it `2027`. Choose **Public** for free GitHub Pages hosting, if you are comfortable with the app code and resolution targets being publicly visible. Your actual answers are not included in the repository.
2. On the repository's **Code** page select **Add file → Upload files** (or **uploading an existing file** if the repository is empty).
3. Extract the downloaded ZIP first. Upload the contents of the extracted project: `index.html`, `style.css`, `app.js`, `manifest.webmanifest`, `sw.js`, the `icons/` folder and `README.md`. Include `.nojekyll` if your computer shows hidden files; it is optional.
4. Click **Commit changes** to the main branch. Keep the files at the repository root, not in another enclosing directory.
5. Open **Settings → Pages**. Under Build and deployment choose **Deploy from a branch**, then branch **main**, folder **/(root)**, and click **Save**.
6. Wait for the Pages deployment to finish. GitHub displays the URL under Settings → Pages. It normally looks like `https://YOUR-USERNAME.github.io/2027/`.
7. Open that URL and complete your check-in.

Official GitHub Pages guide: <https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site>

## Install on iPhone

1. Open the GitHub Pages address in Safari (not the GitHub app).
2. Tap the Share button (square with an up arrow).
3. Select **Add to Home Screen**. If prompted, enable **Open as Web App**.
4. Tap **Add**. Open the 2027 Home Screen icon every day.
5. Ideally install the app before your first check-in: on iOS, a standalone Home Screen web app may have separate storage from Safari.

Android Chrome: open the same URL, tap the menu, then **Install app** or **Add to Home screen**.

## Privacy, backup, and limitations

The app is entirely static: it needs no API keys, subscriptions, backend, login or tracking service. Your daily answers live in browser localStorage on the device/app where you logged them. They are **not** Git commits and are not automatically synchronized with other devices or browsers. GitHub hosts the source code and static website only.

The app can work offline after it has been loaded successfully online and the service worker has cached its files. Browser storage can be deleted by the user or reclaimed by the device. In the **Data** tab, export a backup regularly and save it to Files/iCloud Drive. Import that backup in the new app/browser when switching devices. Import validates the file and merges newer entries; it never counts duplicates.

Check-ins are restricted to 2027 Jakarta calendar days through the current date. The date rule uses the device clock. A missed day stays blank until you explicitly choose its date and save all four answers. You can also restore previously saved entries from a backup.

## Local preview

No build step or package dependencies.

```sh
python -m http.server 8000
```

Open <http://localhost:8000>. Use a local HTTP server rather than opening the HTML via a file URL for reliable app installation/offline behavior.

## Project structure

- `index.html` — app screens and daily check-in
- `style.css` — responsive design
- `app.js` — calendar, storage, calculations, backup and navigation
- `manifest.webmanifest`, `sw.js`, `icons/` — installable/offline web app
