# Chad’s Chemistry SOS

Version 2026.12.03.14.6 — Work Zone Lighting & Parking

An educational, browser-based chemistry delivery game. No package installation or build step is required. Open the project folder in VS Code and serve `index.html` with a local static server (such as Live Server).

## Source map

| Folder | Purpose |
| --- | --- |
| `js/core/` | Shared state, periodic table, vehicle physics, rendering loop and boot |
| `js/gameplay/` | Cat attacks, progression, laser defense, cleanup and drones |
| `js/events/` | Cosmetic chases, seasonal scheduling and animation scenes |
| `js/art/` | Shared cat sprite, costumes and autumn artwork |
| `js/weather/` | Particles, seasonal milestones, night cycle and headlights |
| `js/ui/` | Intro, training, truck paint, journal, patch notes and weather preview buttons |
| `css/` | Interface styles |

`index.html` intentionally loads classic scripts in a specific order because the game currently uses a shared global scope. `js/core/main.js` must stay last. This is a directory-level refactor, not an ES module rewrite.

## Common edits

- Depot and path lamps: `js/weather/night-lighting.js`.
- Holiday light removal timing: `js/events/weather-scheduler.js` (`WINTER_LIGHTS_LIFETIME`).

- Patch notes and version: `js/ui/tutorial.js` (`PATCH_VERSION`, `PATCH_NOTES`).
- Shared cat body and running animation: `js/art/cat-art.js` (`drawChad`).
- Halloween costume artwork: `js/art/costumes.js`.
- Rain, snow and blossom scenes: `js/events/weather-events.js`.
- Harvest tractor, turkey and holiday scenes: `js/events/holiday-events.js`.
- Seasonal event order and delay: `js/events/weather-scheduler.js`.
- Night-only flashlight cat: `js/events/night-events.js`.
- Day/night and weather milestones: `js/weather/seasons.js`.
- Fall pumpkins and candy scene: `js/art/autumn-art.js`.

## Upgrade from V14.5

Back up any locally modified source files first. Replace the old `js` directory with the archive’s new `js` directory, and replace `index.html`, `css/style.css`, `README.md` and `UPDATE-NOTES.txt`. Do not replace or delete `.git`. Existing browser save keys are unchanged. Review `git status` and test the game before pushing. Merely merging the new folder will leave obsolete root-level scripts in place (they are no longer loaded).

## Testing scenes

Open Cheats, accept the warning, and select a weather preview. Each weather scene is cosmetic and should not change freight save data. A real cat attack may interrupt a preview. See `UPDATE-NOTES.txt` for validation scope and version history.
