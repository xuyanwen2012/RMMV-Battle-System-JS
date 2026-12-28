# RPG Maker MV 群战系统

[English](README.md) | 中文

在 RPG Maker MV 的地图上进行整支军队的即时战斗。你是几十名士兵中的一员，玩法类似《骑马与砍杀》。步兵、弓手和骑兵会保持阵型、选择目标、举盾格挡，也会倒下。

![两支军队在地图上交战](docs/images/battle.png)

## 试玩

**[在浏览器里直接玩](https://xuyanwen2012.github.io/RMMV-Battle-System-JS/)**，电脑和手机都可以。也可以克隆本仓库，用 RPG Maker MV 打开 `Game.rpgproject`。

| | 键盘 | 手机 |
| --- | --- | --- |
| 移动 | 方向键 | 左侧摇杆 |
| 攻击 | Z、空格或回车 | 攻击 |
| 跳开 | A | 跳 |
| 奔跑 | Shift | 跑 |
| 显示所有血条 | Ctrl | |

## 用到你的游戏里

[使用说明](docs/GUIDE.zh.md)介绍要复制哪些文件、怎样布置军队、怎样开始和结束战斗，以及怎样添加自己的兵种。

| 插件 | 作用 | 必需 |
| --- | --- | --- |
| `MBBS_MV` | 群战系统本体 | 是 |
| `InputExtra`（作者 taroxd） | 读取 A 键 | 是 |
| `MBBS_InstantMessage` | 显示谁被击倒 | |
| `MBBS_BattlerHPBar` | 血条和弹药条 | |
| `MBBS_DamagePopUp` | 伤害数字 | 是，`MBBS_MV` 会调用它 |
| `MBBS_ElasticallyScroll` | 弹性镜头 | |
| `MBBS_ChangeMapTileSize` | 更小的图块，例如 32 × 32 | |
| `MBBS_TouchControls` | 手机和平板的触屏按键 | |

## 现状

写于 2016 到 2017 年，2026 年 12 月重新更新，改动见[更新记录](CHANGELOG.md)。欢迎反馈问题。

本系统用于 RPG Maker MV。[rmmz_mbbs_plugins](https://github.com/xuyanwen2012/rmmz_mbbs_plugins) 是 MZ 版的开头，但里面还没有战斗。

喜欢 RPG Maker 的话，也可以看看 [vkrgss](https://github.com/xuyanwen2012/vkrgss-rs)：在 Linux、macOS 和 Android 上运行 RPG Maker XP、VX 和 VX Ace 的游戏。

## 许可证

作者自己写的插件代码采用 [MIT 许可证](LICENSE)，具体包含哪些文件见 [THIRD-PARTY.md](THIRD-PARTY.md)。别人的插件、引擎、图像、字体和声音都不包括在内。

## 致谢

`MBBS_InstantMessage` 移植自英顺的马甲的 RPG Maker XP 脚本，已获原作者允许。`YEP_CoreEngine` 的作者是 Yanfly，`InputExtra` 是 taroxd，`MBS_MapZoom` 是 Masked，`TDDP_FluidTimestep` 是 Tor Damian Design，`bgpCore` 是 Four。项目里还有别的插件（作者写在文件开头），以及来自 RPG Maker 素材包（©2015 KADOKAWA CORPORATION./YOJI OJIMA）的图像与声音。

战场上的士兵、箭、血迹、树和建筑由本系统作者绘制。`audio/` 里有一部分音乐和音效来自当年 Mod 社区常用的其他来源，不是作者的作品，这里不对它们授予任何许可，网页试玩也不包含它们。

把别人的插件、图像或声音用到自己的游戏之前，请先确认它们的使用条款。
