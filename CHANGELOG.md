# Changelog

## 0.12.0

### Improvements
- Dependency updates and security patches; `glob` upgraded to v15 and `minimatch` to v11, `yarn audit` reports 0 vulnerabilities (#533)
- Upgrade `jimp` from v1 to v2 (requires Node.js 22+) (#592)

## 0.11.1

### Bug Fixes
- Channel, guild and guild member gateway events no longer log a `TypeError` when no handlers are registered for them; `RegisterChannelUpdateEvent` now registers to the channel update event instead of channel create (#600)

## 0.11.0

### New Features
- `/inventory` can be sorted by card id, name, or type (#278)
- `/give card` accepts an optional `quantity` to grant multiple copies at once (#359)
- `/series list` supports an `unclaimed` filter (slash option and Unclaimed/Back buttons) to show only series with cards you still need (#426)
- `/series view` embed title shows per-series completion percentage (e.g. `Series · 67% complete`) (#540)
- `/series list` embed shows global catalog completion percentage and owned/total card counts (#539)

### Improvements
- Claimable `/drop` and reroll embeds show `Dropped by` until claimed, then switch to `Claimed by` (#397)
- `/series view` has an optional parameter to disable the colour filter for better performance (#355)
- Removed the obsolete `version` tag from Docker Compose (#441)
- Stage CI now runs on push to `main` (#476)
- Dependency updates and security patches (#531)
- Upgrade `@types/uuid` from v10 to v11 (#561)
- Upgrade TypeScript to v7 via `@typescript/native` (side-by-side with `@typescript/typescript6` for eslint/ts-jest API) (#559)
- Upgrade release helper `np` to v12 (`yarn release` still uses `--no-publish`; requires Node.js 22+) (#558)
- Upgrade TypeORM from 0.3 to 1.x; MySQL driver switched from `mysql` to `mysql2` (required by TypeORM 1.x) (#562)
- Added Forgejo issue templates (#484)

### Bug Fixes
- A missing card image no longer crashes the bot: `/id`, drops, rerolls, multidrops and `/view` reply with a "card's image is unavailable" message and log the missing path (#586)
- Command, button and dropdown dispatchers now await handlers, so async errors are caught and the user gets an error reply instead of the process exiting; unhandled rejections are logged as a backstop (#586)

### Documentation
- Added `copilot-instructions.md` for AI-assisted development (#472)

## 0.10.1

### Improvements
- Safe mode activation now logs the underlying error in the app logger (#554)

## 0.10.0

### New Features
- Added effects to increase the chance of getting gold, legendary, and manga cards (#456)
	- These double the chosen rarity’s rate and reduce the others accordingly
- `/multidrop` now shows a summary when it finishes, including what was kept, what was sacrificed, and your new balance (#383)

### Improvements
- The unclaimed-card effect chance is now based on how much of the card pool you still need, with configured min/max bounds instead of a flat 50% (#455)
- `/series list` now shows claim progress per series (e.g. `(30/40)`) (#295)
- Card metadata loading activates safe mode if a series/card object is undefined (#473)
- Logger output is capped at debug/verbose (#364)
- Dependency updates and security patches (#445, #458, #459, #460, #461, #462, #463)
- Fixed the Forgejo Actions deploy workflow when `rsync` was missing (#488)

### Documentation
- Added documentation on how to set up the logger (#271)
