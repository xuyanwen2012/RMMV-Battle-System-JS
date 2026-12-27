//=============================================================================
// Mount Blade Battle System Engine Plugins - Touch Controls
// MBBS_TouchControls.js
//=============================================================================
/*:
 * @plugindesc v1.0 On-screen buttons for phones and tablets. 触屏按键
 * @author Ivan
 *
 * @param Show
 * @desc auto shows the buttons on devices with a touch screen. always / never
 * Default: auto
 * @default auto
 * @param Opacity
 * @desc Opacity of the buttons, from 0 to 1.
 * Default: 0.55
 * @default 0.55
 * @param Always Use OGG
 * @desc Play .ogg on phones too when the browser can, so the game needs no .m4a files. true / false
 * Default: true
 * @default true
 *
 * @help
 * Place this plugin below InputExtra.
 *
 * Left: a pad for eight directions.
 * Right: Attack (OK), Jump (A), Run (hold) and Menu (cancel).
 * Several buttons can be held at the same time.
 *
 * 放在 InputExtra 之后。左边是八方向键，右边是攻击、跳开、奔跑和菜单，可同时按住多个。
 */

(function() {
    'use strict';

    var parameters = PluginManager.parameters('MBBS_TouchControls');
    var show = String(parameters['Show'] || 'auto');
    var opacity = Number(parameters['Opacity'] || 0.55);

    if (parameters['Always Use OGG'] !== 'false') {
        AudioManager.audioFileExt = function() {
            return WebAudio.canPlayOgg() ? '.ogg' : '.m4a';
        };
    }

    var KEYS = { left: 37, up: 38, right: 39, down: 40, attack: 90, jump: 65, run: 16, menu: 88 };

    // How many fingers hold each key. The keys go through the handlers of the
    // keyboard, so that InputExtra and other input plugins see them too.
    var held = {};

    function send(handler, name) {
        Input[handler]({ keyCode: KEYS[name], preventDefault: function() {} });
    }
    function press(name) {
        held[name] = (held[name] || 0) + 1;
        if (held[name] === 1) {
            send('_onKeyDown', name);
        }
    }
    function release(name) {
        if (held[name] > 0) {
            held[name]--;
            if (held[name] === 0) {
                send('_onKeyUp', name);
            }
        }
    }

    // Keeps the touch from reaching TouchInput, which would take it as a tap on the map.
    function swallow(element) {
        ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mouseup',
         'contextmenu'].forEach(function(type) {
            element.addEventListener(type, function(event) {
                // Browsers only let a touch start the sound, so pass that part on.
                if (type === 'touchend' && WebAudio._context &&
                    WebAudio._context.state === 'suspended') {
                    WebAudio._context.resume();
                }
                event.preventDefault();
                event.stopPropagation();
            }, { passive: false });
        });
    }

    function makeButton(name, label, right, bottom, size) {
        var button = document.createElement('div');
        button.id = 'mbbs-' + name;
        button.textContent = label;
        button.style.cssText = 'position:absolute;right:' + right + 'px;bottom:' + bottom +
            'px;width:' + size + 'px;height:' + size + 'px;line-height:' + size + 'px;' +
            'border-radius:50%;text-align:center;font:bold 14px/' + size + 'px sans-serif;' +
            'color:#fff;background:rgba(0,0,0,.6);border:2px solid #fff;box-sizing:border-box;' +
            'pointer-events:auto;touch-action:none';
        var pointers = {};
        button.addEventListener('pointerdown', function(event) {
            event.stopPropagation();
            pointers[event.pointerId] = true;
            press(name);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(type) {
            button.addEventListener(type, function(event) {
                if (pointers[event.pointerId]) {
                    delete pointers[event.pointerId];
                    release(name);
                }
            });
        });
        swallow(button);
        return button;
    }

    function makePad() {
        var size = 150;
        var pad = document.createElement('div');
        pad.id = 'mbbs-pad';
        pad.style.cssText = 'position:absolute;left:16px;bottom:16px;width:' + size +
            'px;height:' + size + 'px;border-radius:50%;box-sizing:border-box;' +
            'background:rgba(0,0,0,.4);border:2px solid #fff;pointer-events:auto;touch-action:none';
        var knob = document.createElement('div');
        knob.style.cssText = 'position:absolute;left:50%;top:50%;width:56px;height:56px;' +
            'margin:-28px 0 0 -28px;border-radius:50%;background:#fff;pointer-events:none';
        pad.appendChild(knob);

        var pointer = null;
        var directions = [];

        function setDirections(next) {
            directions.filter(function(d) { return next.indexOf(d) < 0; }).forEach(release);
            next.filter(function(d) { return directions.indexOf(d) < 0; }).forEach(press);
            directions = next;
        }
        function follow(event) {
            var rect = pad.getBoundingClientRect();
            var x = event.clientX - rect.left - rect.width / 2;
            var y = event.clientY - rect.top - rect.height / 2;
            var length = Math.sqrt(x * x + y * y);
            var next = [];
            if (length > 16) {
                // A direction counts when the finger is within 67.5 degrees of it.
                if (Math.abs(x) > length * 0.383) {
                    next.push(x < 0 ? 'left' : 'right');
                }
                if (Math.abs(y) > length * 0.383) {
                    next.push(y < 0 ? 'up' : 'down');
                }
            }
            var reach = Math.min(1, 47 / Math.max(length, 1));
            knob.style.transform = 'translate(' + x * reach + 'px,' + y * reach + 'px)';
            setDirections(next);
        }
        pad.addEventListener('pointerdown', function(event) {
            event.stopPropagation();
            if (pointer === null) {
                pointer = event.pointerId;
                pad.setPointerCapture(pointer);
                follow(event);
            }
        });
        pad.addEventListener('pointermove', function(event) {
            if (event.pointerId === pointer) {
                follow(event);
            }
        });
        ['pointerup', 'pointercancel'].forEach(function(type) {
            pad.addEventListener(type, function(event) {
                if (event.pointerId === pointer) {
                    pointer = null;
                    knob.style.transform = '';
                    setDirections([]);
                }
            });
        });
        swallow(pad);
        return pad;
    }

    function wanted() {
        if (show === 'always' || show === 'never') {
            return show === 'always';
        }
        return Utils.isMobileDevice() || (navigator.maxTouchPoints > 0 &&
            window.matchMedia('(pointer: coarse)').matches);
    }

    function create() {
        var zh = /^zh/i.test(navigator.language || '');
        if (window.MBBS_MV && MBBS_MV.language) {
            zh = MBBS_MV.language() === 'zh';
        }
        var layer = document.createElement('div');
        layer.id = 'mbbs-touch-controls';
        layer.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:50;' +
            'pointer-events:none;user-select:none;-webkit-user-select:none;opacity:' + opacity;
        layer.appendChild(makePad());
        layer.appendChild(makeButton('attack', zh ? '攻击' : 'Attack', 20, 24, 84));
        layer.appendChild(makeButton('jump', zh ? '跳' : 'Jump', 112, 20, 60));
        layer.appendChild(makeButton('run', zh ? '跑' : 'Run', 24, 118, 60));
        layer.appendChild(makeButton('menu', zh ? '菜单' : 'Menu', 98, 98, 52));
        document.body.appendChild(layer);
    }

    if (wanted()) {
        var _Scene_Boot_create = Scene_Boot.prototype.create;
        Scene_Boot.prototype.create = function() {
            _Scene_Boot_create.call(this);
            create();
        };
    }
})();
