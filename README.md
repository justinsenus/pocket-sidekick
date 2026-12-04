# Pocket Sidekick

[Open Pocket Sidekick](https://justinsenus.github.io/pocket-sidekick/)

Choose and name a sidekick, set your own goals and daily habits, and log food, water, workouts, sleep, and weight.

## Install and keep your progress

On iPhone or iPad, open the app in Safari and tap **Share → Add to Home Screen**. Turn on **Open as Web App** if prompted. Open Pocket from the new icon and create your sidekick there.

The app saves your character, goals, and history in the browser or Home Screen app you use. Use **Install & backup** to export and restore progress between them or move it to another device. Keep the backup file private because it contains your logs.

The food picker includes quick foods, U.S. McDonald’s, and the Elm Street BAD BRGR menu. BAD BRGR items can be logged without entering nutrition values.

## Edit and build

The interface and tracker are in src/. Extract pocket-artwork.zip at the repository root to prepare the art, app icons, and manifest. Use Node.js 24 and npm ci to install dependencies. Run npm run dev for a local preview or npm run build to build the static site under docs/.

GitHub Pages builds and publishes changes pushed to main automatically.
