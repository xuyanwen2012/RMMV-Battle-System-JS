# Changelog

## December 2026

### Added

- A battle ends by itself. The result is shown, and after five seconds or a key press the game goes on where the hero stands. Before, nothing happened until the cancel key was pressed, and nothing said so ([#2](https://github.com/xuyanwen2012/RMMV-Battle-System-JS/issues/2)).
- Parameters for the delay, a game over on defeat, a variable for the result, and common events after a victory or a defeat.
- Plugin commands `EndEFSBattle`, `AddEFSSoldier` and `SetEFSFormation`. `StartEFSBattle` and `StartInstantEFSBattle` work besides the old misspelled names.
- English battle messages and soldier names ([#3](https://github.com/xuyanwen2012/RMMV-Battle-System-JS/issues/3)). The language follows the player's system or the parameter `Language`.
- `MBBS_TouchControls`: buttons for phones and tablets, several at once ([#1](https://github.com/xuyanwen2012/RMMV-Battle-System-JS/issues/1)).
- An MIT licence for the author's own plugin code.
- A demo for the browser (built from the project), a guide in English and Chinese, and tests that play the demo.

### Changed

- The map player and the followers are hidden while the hero fights. Before, a second player stood on the battlefield.
- Saving is off during a battle on the map, because a save does not hold the armies.
- PageUp (Q) adds a soldier only when `Debug Keys` is on.
- `MBBS_MV` no longer forces the folder `img/tilesets32`. Only `MBBS_ChangeMapTileSize` changes it.

### Fixed

- `Maxium Armies` and `Maxium Units allowed in EFS battle.` were never read.
- Adding a soldier to a command unit from a script failed with an error, and the check of the soldier's type was wrong.
- A soldier added during a battle did not see enemies that were added before.
- An event whose first comment was something else could stop the start of a battle with an error.
- An error when two captains stood on the same tile.
- Two sounds of the reinforcement animation did not exist.
- The hero could jump off the map or into a wall and be stuck there.
- Leaving a battle through the menu and starting or loading a game went on with the old battle, and the player could not move.
- `StartInstantEFSBattle` failed with an error when the party had fewer than three members.
- `criticalHit` had no effect.
- Every moving soldier halved the accuracy of an arrow. Now one that moves along its path does not.
- The damage of arrows was added to the next number shown, and a shield was checked against the archer's direction instead of the arrow's.
