# Guide

English | [中文](GUIDE.zh.md)

## Install

1. Copy the plugins you want from `js/plugins/` to the same folder of your project. `MBBS_MV`, `InputExtra` and `MBBS_DamagePopUp` are needed.
2. Copy `data/EFS_Soldier.json`, `data/EFS_Sound.json` and `data/EFS_DefaultArmies.json` to `data/`.
3. Copy the character sheets that your soldiers use from `img/characters/`, together with the files that start with `Missile_` and `DROP_`. For the health bars, also copy the images named in the parameters of `MBBS_BattlerHPBar` from `img/system/`.
4. Copy the sounds named in `EFS_Sound.json`, or change the names in that file to sounds you have.
5. Turn the plugins on in the order of this project's plugin manager: `MBBS_MV`, `MBBS_InstantMessage`, `MBBS_BattlerHPBar`, `MBBS_DamagePopUp`, `MBBS_ElasticallyScroll`, `MBBS_ChangeMapTileSize`, `InputExtra`, `MBBS_TouchControls`.

The hits use animations 1, 2, 3, 5 to 8, 10 to 13 and 15 to 17 of the database. Copy them from this project or make your own with the same numbers.

`MBBS_ChangeMapTileSize` needs tilesets of the smaller size in their own folder. Leave it off to keep the normal 48 × 48 tiles.

## Place the armies

Every soldier is an event. Its page starts with one comment of four lines:

```
EFS_Battler
#TeamID: 1
#CommandUnitID: 1
#SoldierTypeID: 3
```

| Line | Meaning |
| --- | --- |
| `TeamID` | 0 is the player's army, 1 and up are enemies |
| `CommandUnitID` | The group that moves in formation behind one captain, from 1 to the parameter `Maxium Command Unites` (5) |
| `SoldierTypeID` | The `id` in `data/EFS_Soldier.json` |

The player is a soldier too: place one event of team 0 with type 10. Without it, the armies fight on their own.

## Start a battle

Run this plugin command from any event on the map:

```
StartInstantEFSBattle
```

If the event starts by itself (autorun), erase it afterwards with *Erase Event*, or the hero cannot move.

## End a battle

A battle ends when the player's army or all enemy armies are down. The result stays on screen for `Battle End Delay` seconds, or until OK or cancel is pressed. The game then goes on where the hero stands.

| Parameter | Use |
| --- | --- |
| `Result Variable` | This game variable gets 0 for a victory, 1 for an aborted battle, 2 for a defeat |
| `Victory Common Event`, `Defeat Common Event` | What happens next: a reward, a transfer, the next battle |
| `Defeat Is Game Over` | Go to the game over screen instead |

To stop a battle early, for example after a time limit, use `EndEFSBattle` in a parallel event.

## Change a running battle

Use these in a parallel event:

| Command | Does |
| --- | --- |
| `AddEFSSoldier 0 1 12 3` | Adds three soldiers of type 12 to command unit 1 of team 0. The unit needs a living soldier. |
| `SetEFSFormation 0 1 2` | Gives command unit 1 of team 0 a formation: 0 rectangle, 1 loose, 2 triangle, 3 pike |

## Make your own soldiers

Copy an entry in `data/EFS_Soldier.json` and give it the next `id`. The entries must stay in the order of their ids.

| Field | Meaning |
| --- | --- |
| `name`, `nameEn` | Name in messages. `nameEn` is used when the language is English. |
| `characterName` | Sheet in `img/characters/` |
| `isArcher`, `isCalvary` | Shoots; is mounted |
| `isHeavy` | Is not pushed back by hits |
| `isPlayer` | Is controlled by the player |
| `hpMax`, `moveSpeed` | Health and speed |
| `attackSkill`, `defenceSkill` | Chance to strike or to block when two soldiers meet |
| `baseAtk`, `piercingAtk` | Damage in melee. Armor and shields do not stop the piercing part. |
| `sBaseAtk`, `sPiercingAtk` | The same for arrows |
| `armor`, `shield` | Damage taken off |
| `ammoMax`, `atkFrequency`, `engageRange`, `accuracy` | Arrows, frames between two shots, range in tiles, chance to hit in percent |
| `liveChance` | Chance in percent to be knocked out instead of killed |
| `seList` | Ids in `EFS_Sound.json`. The first is for hits, the second for blocks. The other four are not used yet. |

To make a soldier shoot, set `isArcher` to `true` and give it `ammoMax`, `sBaseAtk`, `engageRange`, `accuracy` and `atkFrequency`. Type 3 is an example. In fields with three numbers, only the first is used.

The eight characters of a sheet are the poses: 1 walks, 2 to 4 attack, 5 blocks, 6 falls, 7 shoots.

## Language

`Language` is `auto`, `en` or `zh`. To add a language, copy the block `en` in `MBBS_MV.Text` at the top of `MBBS_MV.js`, for example as `pt`, translate it, and set the parameter to `pt`. In these texts, `%1` is the soldier who fell and `%2` the one who struck.

## Test

```sh
npm install --no-save playwright && npx playwright install chromium
node tests/battle.test.js
```

`python3 tools/build_demo.py build/demo` makes the folder of the web demo.
