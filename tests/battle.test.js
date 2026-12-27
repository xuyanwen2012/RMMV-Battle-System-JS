// Plays the demo in a headless browser: node tests/battle.test.js
// Needs Playwright with Chromium (npm install --no-save playwright && npx playwright install chromium).
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium, devices } = require('playwright');

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const shots = process.env.SCREENSHOTS;

const server = http.createServer((req, res) => {
    const file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404).end();
        return;
    }
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
});

async function open(browser, lang, options = {}) {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, ...options });
    const page = await context.newPage();
    page.errors = [];
    page.on('pageerror', e => page.errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) page.errors.push(r.status() + ' ' + r.url()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?lang=${lang}`);
    await page.waitForFunction(() => window.$gameMessage && $gameMessage.isBusy());
    return page;
}

// Waits for game frames instead of time: a slow machine can draw fewer than ten a second.
const frames = async (page, count) => {
    const start = await page.evaluate(() => Graphics.frameCount);
    await page.waitForFunction(end => Graphics.frameCount >= end, start + count);
};
const press = async (page, key) => {
    await page.keyboard.down(key);
    await frames(page, 4);
    await page.keyboard.up(key);
    await frames(page, 4);
};

const startBattle = async page => {
    await page.waitForTimeout(500);
    // the message may need one press to finish drawing and one to close
    for (let i = 0; i < 10 && !await page.evaluate(() => EFSBattleManager.isInMain()); i++) {
        await press(page, 'z');
        await page.waitForTimeout(300);
    }
    assert(await page.evaluate(() => EFSBattleManager.isInMain()), 'the battle did not start');
};
const wipeOut = (page, team) => page.evaluate(team => {
    EFSBattleManager._armies[team].forEach(cu => cu.getFighters().forEach(f => {
        if (!f.isDead()) {
            f.core()._hp = 0;
            f.processDie();
        }
    }));
}, team);
const command = (page, name, ...args) => page.evaluate(
    ([name, args]) => new Game_Interpreter().pluginCommand(name, args), [name, args]);
const battleOver = page => page.waitForFunction(
    () => !EFSBattleManager.isInstantBattle() && SceneManager._scene instanceof Scene_Map &&
        SceneManager._scene.isActive(), null, { timeout: 20000 });

const tests = {
    async 'victory ends by itself, sets the variable and runs the common event'(browser) {
        const page = await open(browser, 'en');
        await startBattle(page);
        assert(await page.evaluate(() => $gamePlayer.isTransparent() && !$gameSystem.isSaveEnabled()));
        await page.keyboard.down('ArrowRight');
        await page.waitForFunction(() => $gameMap.getBattlerObjects()
            .find(b => b instanceof Game_EFS_Hero).x > 45, null, { timeout: 10000 });
        await page.keyboard.up('ArrowRight');
        await page.waitForTimeout(500);
        const hero = await page.evaluate(() => {
            const h = $gameMap.getBattlerObjects().find(b => b instanceof Game_EFS_Hero);
            return [h.x, h.y];
        });
        await page.evaluate(() => $gameVariables.setValue(1, 9));
        await wipeOut(page, 1);
        await page.waitForTimeout(600);
        assert.strictEqual(await page.evaluate(() => EFSBattleManager._result), 0);
        if (shots) await page.screenshot({ path: path.join(shots, 'victory-en.png') });
        await battleOver(page);
        await page.waitForFunction(() => $gameMessage.isChoice());
        const after = await page.evaluate(() => ({
            result: $gameVariables.value(1), at: [$gamePlayer.x, $gamePlayer.y],
            hidden: $gamePlayer.isTransparent(), save: $gameSystem.isSaveEnabled(),
            soldiers: $gameMap.getBattlerObjects().length
        }));
        assert.deepStrictEqual(after, { result: 0, at: hero, hidden: false, save: true, soldiers: 0 });
        // "Again" reloads the map and starts over
        await page.waitForTimeout(500);
        for (let i = 0; i < 6 && await page.evaluate(() => $gameMessage.isChoice()); i++) {
            await press(page, 'z');
            await page.waitForTimeout(400);
        }
        await page.waitForFunction(() => $gameMessage.isBusy() && !$gameMessage.isChoice());
        await startBattle(page);
        return page;
    },
    async 'OK closes the result after a second, a defeat can be game over'(browser) {
        const page = await open(browser, 'zh');
        await startBattle(page);
        await page.evaluate(() => { MBBS_MV.Param.battleEndDelay = 0; MBBS_MV.Param.defeatIsGameOver = true; });
        await wipeOut(page, 0);
        await page.waitForTimeout(7000);
        assert(await page.evaluate(() => EFSBattleManager.isBattleEnd()), 'it did not wait for a key');
        if (shots) await page.screenshot({ path: path.join(shots, 'defeat-zh.png') });
        await press(page, 'x');
        await page.waitForFunction(() => SceneManager._scene instanceof Scene_Gameover);
        return page;
    },
    async 'the plugin commands add soldiers, change the formation and end the battle'(browser) {
        const page = await open(browser, 'en');
        await startBattle(page);
        const count = () => page.evaluate(() => EFSBattleManager._armies[0][0].getFighters().length);
        const before = await count();
        await command(page, 'AddEFSSoldier', '0', '1', '12', '3');
        assert.strictEqual(await count(), before + 3);
        await command(page, 'AddEFSSoldier', '7', '1', '12');
        await command(page, 'SetEFSFormation', '0', '1', '2');
        assert(await page.evaluate(() => EFSBattleManager._armies[0][0]._formation ===
            Game_EFS_CommandUnits.FORMATION_TRIANGLE));
        await page.waitForTimeout(1500);
        await command(page, 'EndEFSBattle');
        await battleOver(page);
        assert.strictEqual(await page.evaluate(() => $gameVariables.value(1)), 1);
        return page;
    },
    async 'the messages follow the language'(browser) {
        for (const [lang, text] of [['en', /^Mercenary Swordsman (killed|knocked out) Imperial/], ['zh', /^雇佣剑士(杀死|击昏)了帝国/]]) {
            const page = await open(browser, lang);
            await startBattle(page);
            const message = await page.evaluate(() => {
                const a = EFSBattleManager._armies[0].map(c => c.getFighters()).flat().find(f => f._soldierID === 12);
                const t = EFSBattleManager._armies[1][0].getFighters()[0];
                EFSBattleManager.displayKillingInfo(t, a);
                return $gameSystem.notifications.slice(-1)[0].msg;
            });
            assert(text.test(message), message);
            assert.deepStrictEqual(page.errors, []);
            await page.context().close();
        }
    },
    async 'the hero cannot jump out of the map or into a wall'(browser) {
        const page = await open(browser, 'en');
        await startBattle(page);
        const stuck = await page.evaluate(() => {
            const h = $gameMap.getBattlerObjects().find(b => b instanceof Game_EFS_Hero);
            const open = (x, y) => $gameMap.isValid(x, y) &&
                [2, 4, 6, 8].some(d => $gameMap.isPassable(x, y, d));
            const bad = [];
            let blocked = 0;
            for (let x = 0; x < $gameMap.width(); x++) {
                for (let y = 0; y < $gameMap.height(); y++) {
                    if (!open(x, y)) continue;
                    for (const d of [2, 4, 6, 8]) {
                        h.locate(x, y);
                        h.setDirection(d);
                        h.jumpAway();
                        if (h.x === x && h.y === y) blocked++;
                        if (!open(h.x, h.y)) bad.push([x, y, d]);
                    }
                }
            }
            return { bad: bad.length, blocked };
        });
        assert.strictEqual(stuck.bad, 0);
        assert(stuck.blocked > 0, 'the map has no edge or wall to test with');
        return page;
    },
    async 'a new game does not go on with the battle of the last one'(browser) {
        const page = await open(browser, 'en');
        await startBattle(page);
        await page.evaluate(() => { DataManager.setupNewGame(); SceneManager.goto(Scene_Map); });
        await page.waitForFunction(() => SceneManager._scene instanceof Scene_Map && SceneManager._scene.isActive());
        assert.deepStrictEqual(await page.evaluate(() =>
            [EFSBattleManager.inEFSBattle(), EFSBattleManager.isInstantBattle(), EFSBattleManager.isInMain()]),
            [false, false, false]);
        return page;
    },
    async 'a party of one can start a battle'(browser) {
        const page = await open(browser, 'en');
        await page.evaluate(() => { $gameParty._actors = [1]; });
        await startBattle(page);
        return page;
    },
    async 'critical hits, arrows and damage numbers follow the data'(browser) {
        const page = await open(browser, 'en');
        await startBattle(page);
        const seen = await page.evaluate(() => {
            const all = $gameMap.getBattlerObjects();
            const hero = all.find(b => b instanceof Game_EFS_Hero);
            const enemy = all.find(b => b._team === 1);
            const randomInt = Math.randomInt;
            enemy.core()._hp = enemy.core()._hpMax = 1e6;
            // a critical hit is one below `criticalHit`
            Math.randomInt = () => 0;
            hero.core()._criticalHit = 1;
            hero.dealDamage(enemy);
            const critical = enemy.getDamageCritical();
            // an arrow must not add to the number of the next hit
            const before = enemy.core()._hp;
            const archer = all.find(b => b._isArcher);
            archer.dealMissileDamage(enemy, new Game_Missile(archer, enemy.x, enemy.y, 80, enemy));
            const afterArrow = enemy.core()._hp;
            hero.dealDamage(enemy);
            const shown = enemy.getDamageValue();
            const taken = afterArrow - enemy.core()._hp;
            // walking straight at the arrow or away from it does not make it miss
            enemy.isMoving = () => true;
            const accuracy = d => {
                const a = new Game_Missile(hero, enemy._realX, enemy._realY, 80, enemy);
                a._direction = 4;
                enemy._direction = d;
                a.calculateHitChance(enemy);
                return a._accuracy;
            };
            const result = { critical, arrowHurts: afterArrow < before, shown: shown === taken,
                accuracy: [accuracy(4), accuracy(6), accuracy(2)] };
            delete enemy.isMoving;
            Math.randomInt = randomInt;
            return result;
        });
        assert.deepStrictEqual(seen,
            { critical: true, arrowHurts: true, shown: true, accuracy: [80, 80, 40] });
        return page;
    },
    async 'a phone plays with the touch buttons'(browser) {
        const page = await open(browser, 'en', devices['Pixel 7 landscape']);
        await startBattle(page);
        const cdp = await page.context().newCDPSession(page);
        const center = async id => {
            const b = await page.locator('#mbbs-' + id).boundingBox();
            return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
        };
        const pad = await center('pad');
        const attack = await center('attack');
        const right = { x: pad.x + 50, y: pad.y, id: 1 };
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [right] });
        await page.waitForTimeout(500);
        assert.strictEqual(await page.evaluate(() => Input.dir8), 6);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [right, { ...attack, id: 2 }] });
        await page.waitForFunction(() => $gameMap.getBattlerObjects()
            .find(b => b instanceof Game_EFS_Hero).isAttacking(), null, { timeout: 3000 });
        assert.strictEqual(await page.evaluate(() => Input.dir8), 6);
        if (shots) await page.screenshot({ path: path.join(shots, 'phone.png') });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(200);
        assert.strictEqual(await page.evaluate(() => Input.dir8), 0);
        return page;
    }
};

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
    const results = [];
    // One at a time: the pages draw in software and would slow each other down.
    for (const [name, test] of Object.entries(tests)) {
        try {
            const page = await test(browser);
            if (page) {
                assert.deepStrictEqual(page.errors, []);
            }
            await page?.context().close();
            console.log('ok   ' + name);
            results.push(true);
        } catch (error) {
            console.log('FAIL ' + name + '\n' + error.stack);
            results.push(false);
        }
    }
    await browser.close();
    server.close();
    process.exit(results.every(Boolean) ? 0 : 1);
})();
