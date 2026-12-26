# 使用说明

[English](GUIDE.md) | 中文

## 安装

1. 把需要的插件从 `js/plugins/` 复制到你项目的同名目录。`MBBS_MV`、`InputExtra` 和 `MBBS_DamagePopUp` 是必需的。
2. 把 `data/EFS_Soldier.json`、`data/EFS_Sound.json` 和 `data/EFS_DefaultArmies.json` 复制到 `data/`。
3. 从 `img/characters/` 复制兵种用到的行走图，以及以 `Missile_` 和 `DROP_` 开头的文件。要显示血条，还要从 `img/system/` 复制 `MBBS_BattlerHPBar` 参数里写的图片。
4. 复制 `EFS_Sound.json` 里写的音效，或者把其中的名字改成你已有的音效。
5. 按本项目插件管理器里的顺序启用：`MBBS_MV`、`MBBS_InstantMessage`、`MBBS_BattlerHPBar`、`MBBS_DamagePopUp`、`MBBS_ElasticallyScroll`、`MBBS_ChangeMapTileSize`、`InputExtra`、`MBBS_TouchControls`。

攻击效果使用数据库里的 1、2、3、5 到 8、10 到 13 和 15 到 17 号动画。可以从本项目复制，也可以用相同编号自己做。

`MBBS_ChangeMapTileSize` 需要把缩小后的图块放在单独的文件夹里。想保持默认的 48 × 48 图块，就不要启用它。

## 布置军队

每个士兵是一个事件，事件页的第一条指令是一条四行的注释：

```
EFS_Battler
#TeamID: 1
#CommandUnitID: 1
#SoldierTypeID: 3
```

| 行 | 含义 |
| --- | --- |
| `TeamID` | 0 是玩家一方，1 及以上是敌军 |
| `CommandUnitID` | 跟随同一队长、保持阵型的小队，从 1 到参数 `Maxium Command Unites`（5） |
| `SoldierTypeID` | `data/EFS_Soldier.json` 里的 `id` |

玩家自己也是一名士兵：放一个 0 队、10 号兵种的事件。不放的话，两军会自己打。

## 开始战斗

在地图上的任意事件里执行插件指令：

```
StartInstantEFSBattle
```

如果这个事件是自动执行的，之后要用“暂时消除事件”，否则主角无法移动。

## 结束战斗

玩家一方或所有敌军全部倒下时，战斗结束。结果会显示 `Battle End Delay` 秒，按确定键或取消键可以提前关闭，然后游戏从主角所在的位置继续。

| 参数 | 用途 |
| --- | --- |
| `Result Variable` | 把结果写入这个变量：0 胜利，1 中止，2 战败 |
| `Victory Common Event`、`Defeat Common Event` | 之后执行的公共事件，例如奖励、场所移动或下一场战斗 |
| `Defeat Is Game Over` | 战败时直接进入游戏结束画面 |

想提前结束战斗（例如限时），在并行事件里执行 `EndEFSBattle`。

## 改变进行中的战斗

在并行事件里使用：

| 指令 | 作用 |
| --- | --- |
| `AddEFSSoldier 0 1 12 3` | 给 0 队 1 号小队增加三名 12 号兵种，小队里要还有人活着 |
| `SetEFSFormation 0 1 2` | 改变 0 队 1 号小队的阵型：0 方阵，1 散阵，2 三角阵，3 长枪阵 |

## 添加兵种

在 `data/EFS_Soldier.json` 里复制一项，使用下一个 `id`。各项必须按 id 顺序排列。

| 字段 | 含义 |
| --- | --- |
| `name`、`nameEn` | 消息里的名字，语言为英文时使用 `nameEn` |
| `characterName` | `img/characters/` 里的行走图 |
| `isArcher`、`isCalvary` | 会射击；是骑兵 |
| `isHeavy` | 不会被击退 |
| `isPlayer` | 由玩家控制 |
| `hpMax`、`moveSpeed` | 生命和速度 |
| `attackSkill`、`defenceSkill` | 两名士兵相遇时出手或格挡的概率 |
| `baseAtk`、`piercingAtk` | 近战伤害，护甲和盾牌挡不住穿刺部分 |
| `sBaseAtk`、`sPiercingAtk` | 弓箭的伤害，含义同上 |
| `armor`、`shield` | 减免的伤害 |
| `ammoMax`、`atkFrequency`、`engageRange`、`accuracy` | 弹药、两次射击间隔的帧数、射程（格）、命中率（百分比） |
| `liveChance` | 被击昏而不是被杀的概率（百分比） |
| `seList` | `EFS_Sound.json` 里的 id：第一个是击中，第二个是格挡，后四个目前没有用到 |

想让士兵射箭，把 `isArcher` 设为 `true`，并填写 `ammoMax`、`sBaseAtk`、`engageRange`、`accuracy` 和 `atkFrequency`，可以参考 3 号兵种。有三个数字的字段目前只使用第一个。

行走图里的八个角色是不同的动作：1 行走，2 到 4 攻击，5 格挡，6 倒下，7 射击。

## 语言

`Language` 可以是 `auto`、`en` 或 `zh`。要增加语言，在 `MBBS_MV.js` 开头的 `MBBS_MV.Text` 里复制 `en` 一段并翻译，例如命名为 `pt`，再把参数设为 `pt`。文本里 `%1` 是倒下的士兵，`%2` 是出手的士兵。

## 测试

```sh
npm install --no-save playwright && npx playwright install chromium
node tests/battle.test.js
```

`python3 tools/build_demo.py build/demo` 会生成网页试玩的文件夹。
