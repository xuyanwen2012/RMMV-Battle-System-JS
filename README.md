# M&B Battle System for RPG Maker MV

English | [中文](README.zh.md)

Real-time battles between whole armies, on the map, in RPG Maker MV. You fight as one soldier among dozens, in the style of *Mount & Blade*. Infantry, archers and cavalry keep formation, pick their targets, block with shields and fall.

![Two armies fighting on the map](docs/images/battle.png)

## Play the demo

**[Play it in your browser](https://xuyanwen2012.github.io/RMMV-Battle-System-JS/)**, on a computer or a phone. Or clone this repository and open `Game.rpgproject` in RPG Maker MV.

| | Keyboard | Phone |
| --- | --- | --- |
| Move | Arrow keys | Left pad |
| Attack | Z, Space or Enter | Attack |
| Jump away | A | Jump |
| Run | Shift | Run |
| Show all health bars | Ctrl | |

## Use it in your game

[The guide](docs/GUIDE.md) shows which files to copy, how to place armies, how to start and end a battle, and how to add your own soldiers.

| Plugin | Does | Needed |
| --- | --- | --- |
| `MBBS_MV` | The battle system | Yes |
| `InputExtra` (by taroxd) | Reads the A key | Yes |
| `MBBS_InstantMessage` | Messages about who fell | |
| `MBBS_BattlerHPBar` | Health and ammunition bars | |
| `MBBS_DamagePopUp` | Damage numbers | Yes, `MBBS_MV` calls it |
| `MBBS_ElasticallyScroll` | Soft camera | |
| `MBBS_ChangeMapTileSize` | Smaller tiles, such as 32 × 32 | |
| `MBBS_TouchControls` | Buttons for phones and tablets | |

## Status

Written in 2016 and 2017, and brought up to date in December 2026. What changed is in the [changelog](CHANGELOG.md). Bug reports are welcome.

The battle system is for RPG Maker MV. [rmmz_mbbs_plugins](https://github.com/xuyanwen2012/rmmz_mbbs_plugins) was the start of a version for MZ, but it has no battles.

If you like RPG Maker, see also [vkrgss](https://github.com/xuyanwen2012/vkrgss-rs), which runs games of RPG Maker XP, VX and VX Ace on Linux, macOS and Android.

## License

The author's own plugin code is under the [MIT License](LICENSE). [THIRD-PARTY.md](THIRD-PARTY.md) lists the files it covers. Plugins by others, the engine, the graphics, the font and the sounds are not included.

## Credits

`MBBS_InstantMessage` is a port of an RPG Maker XP script by 英顺的马甲, used with permission. `YEP_CoreEngine` is by Yanfly, `InputExtra` by taroxd, `MBS_MapZoom` by Masked, `TDDP_FluidTimestep` by Tor Damian Design and `bgpCore` by Four. The project also contains other plugins, whose authors are named at the top of the files, and graphics and sounds from the RPG Maker runtime packages (©2015 KADOKAWA CORPORATION./YOJI OJIMA).

The soldiers, arrows, blood, trees and buildings of the battlefield were drawn by the author of the battle system. Some music and sound effects in `audio/` come from other sources that were common in the modding community. They are not the author's work, no licence for them is given here, and the web demo leaves them out.

Check the terms of plugins, graphics and sounds by others before you use them in your own game.
