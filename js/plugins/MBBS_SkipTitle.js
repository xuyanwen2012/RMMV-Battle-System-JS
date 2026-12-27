//=============================================================================
// Mount Blade Battle System Engine Plugins - Skip Title
// MBBS_SkipTitle.js
//=============================================================================
/*:
 * @plugindesc v1.0 Starts a new game at once instead of showing the title.
 * @author Chivalry Studio Plugins / Ivan
 *
 * @help The title still appears later, for example after a game over.
 */
(function() {
    'use strict';
    var goto = SceneManager.goto;
    var booted = false;

    SceneManager.goto = function(sceneClass) {
        if (sceneClass === Scene_Title && !booted) {
            DataManager.setupNewGame();
            sceneClass = Scene_Map;
        }
        booted = booted || sceneClass === Scene_Map;
        goto.call(this, sceneClass);
    };
})();
