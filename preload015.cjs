(function preload015() {

    "use strict";

    const {
        contextBridge,
        ipcRenderer
    } = require("electron");

    contextBridge.exposeInMainWorld(
        "ArtsBackHost",

        Object.freeze({

            startLocalServer() {

                return ipcRenderer.invoke(
                    "artsback:server:start"
                );
            }

        })
    );
})();
