"use strict";

const {
    app,
    BrowserWindow,
    Menu,
    dialog,
    session
} = require("electron");

const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");

const DEV = process.argv.includes("--dev");

app.setName("Abyss Knight");

const gotLock = app.requestSingleInstanceLock();

if (!gotLock) {
    app.quit();
}

let mainWindow = null;

function createWindow() {

    const gamePath = path.join(
        __dirname,
        "game",
        "index.html"
    );

    if (!fs.existsSync(gamePath)) {

        dialog.showErrorBox(
            "ArtsBack — Abyss Knight",
            "Не найден game/index.html.\n\n" +
            "Выполните npm run migrate."
        );

        app.quit();

        return;
    }

    const gameURL = pathToFileURL(gamePath).href;

    mainWindow = new BrowserWindow({

        title: "Abyss Knight",

        width: 1440,
        height: 900,

        minWidth: 960,
        minHeight: 540,

        center: true,

        show: false,

        backgroundColor: "#0b1021",

        frame: true,

        autoHideMenuBar: true,

        fullscreenable: true,

        resizable: true,

        useContentSize: true,

        webPreferences: {

            preload: require("node:path").join(
                __dirname,
                "preload015.cjs"
            ),

        

            nodeIntegration: false,

            contextIsolation: true,

            sandbox: true,

            webSecurity: true,

            allowRunningInsecureContent: false,

            backgroundThrottling: true,

            spellcheck: false,

            devTools: DEV
        }
    });

    Menu.setApplicationMenu(null);

    mainWindow.webContents.setWindowOpenHandler(
        () => ({
            action: "deny"
        })
    );

    mainWindow.webContents.on(
        "will-navigate",
        (event, url) => {

            if (url !== gameURL) {
                event.preventDefault();
            }
        }
    );

    mainWindow.webContents.on(
        "will-attach-webview",
        event => {
            event.preventDefault();
        }
    );

    mainWindow.webContents.on(
        "before-input-event",
        (event, input) => {

            if (input.type !== "keyDown") return;

            if (input.isAutoRepeat) return;

            if (
                input.key === "F11" ||
                (input.alt && input.key === "Enter")
            ) {

                event.preventDefault();

                mainWindow.setFullScreen(
                    !mainWindow.isFullScreen()
                );

                return;
            }

            if (
                (input.control || input.meta) &&
                input.key.toLowerCase() === "r" &&
                !DEV
            ) {

                event.preventDefault();

                return;
            }

            if (
                (input.control || input.meta) &&
                ["+", "-", "=", "0"].includes(input.key)
            ) {

                event.preventDefault();

                return;
            }

            if (
                DEV &&
                input.key === "F12"
            ) {

                event.preventDefault();

                mainWindow.webContents.toggleDevTools();
            }
        }
    );

    mainWindow.once("ready-to-show", () => {

        if (!mainWindow) return;

        mainWindow.show();

        mainWindow.focus();
    });

    mainWindow.webContents.on(
        "render-process-gone",
        (event, details) => {

            console.error(
                "Renderer terminated:",
                details.reason
            );

            if (!mainWindow) return;

            dialog.showErrorBox(
                "Abyss Knight — Ошибка",
                "Игровой процесс был остановлен.\n\n" +
                details.reason +
                "\n\nПерезапустите игру."
            );
        }
    );

    mainWindow.webContents.on(
        "did-fail-load",
        (event, code, description) => {

            console.error(
                "Loading failed:",
                code,
                description
            );
        }
    );

    mainWindow.loadFile(gamePath);

    mainWindow.on("closed", () => {

        mainWindow = null;
    });
}

if (gotLock) {

    app.on("second-instance", () => {

        if (!mainWindow) return;

        if (mainWindow.isMinimized()) {

            mainWindow.restore();
        }

        mainWindow.focus();
    });

    app.whenReady().then(() => {

        session.defaultSession
            .setPermissionRequestHandler(
                (webContents, permission, callback) => {

                    callback(false);
                }
            );

        session.defaultSession
            .setPermissionCheckHandler(
                () => false
            );

        createWindow();

        console.log(
            "ArtsBack — Abyss Knight Desktop"
        );

        console.log(
            "Save profile:",
            app.getPath("userData")
        );

        app.on("activate", () => {

            if (BrowserWindow.getAllWindows().length === 0) {

                createWindow();
            }
        });
    });

    app.on("window-all-closed", () => {

        if (process.platform !== "darwin") {

            app.quit();
        }
    });
}
;
(function localServerManager015() {

    "use strict";

    const { ipcMain } = require("electron");

    const http015 = require("node:http");

    const path015 = require("node:path");

    const url015 = require("node:url");

    const fs015 = require("node:fs");

    let pending015 = null;

    let started015 = false;

    const expected015 = url015.pathToFileURL(
        path015.join(
            __dirname,
            "game",
            "index.html"
        )
    ).href;

    function checkHealth015() {

        return new Promise(resolve => {

            let completed = false;

            function finish(value) {

                if (completed) return;

                completed = true;

                resolve(value);
            }

            const request = http015.get(
                {
                    hostname: "127.0.0.1",
                    port: 8080,
                    path: "/health",
                    timeout: 650
                },

                response => {

                    let body = "";

                    response.setEncoding("utf8");

                    response.on("data", chunk => {

                        body += chunk;

                        if (body.length > 8192) {
                            request.destroy();
                            finish(false);
                        }
                    });

                    response.on("end", () => {

                        try {

                            const data = JSON.parse(body);

                            finish(
                                response.statusCode === 200 &&
                                data.online === true &&
                                typeof data.version === "string"
                            );

                        } catch {

                            finish(false);
                        }
                    });

                    response.on("error", () => {
                        finish(false);
                    });
                }
            );

            request.on("timeout", () => {
                request.destroy();
                finish(false);
            });

            request.on("error", () => {
                finish(false);
            });
        });
    }

    async function startServer015() {

        if (await checkHealth015()) {

            return {
                ok: true,
                existing: true,
                address: "ws://127.0.0.1:8080"
            };
        }

        const filename = path015.join(
            __dirname,
            "server",
            "server.cjs"
        );

        if (!fs015.existsSync(filename)) {

            throw new Error(
                "Файл локального сервера отсутствует."
            );
        }

        if (!started015) {

            const oldHost = process.env.HOST;
            const oldPort = process.env.PORT;

            try {

                process.env.HOST = "127.0.0.1";
                process.env.PORT = "8080";

                require(filename);

                started015 = true;

            } finally {

                if (oldHost === undefined) {
                    delete process.env.HOST;
                } else {
                    process.env.HOST = oldHost;
                }

                if (oldPort === undefined) {
                    delete process.env.PORT;
                } else {
                    process.env.PORT = oldPort;
                }
            }
        }

        for (let i = 0; i < 32; i++) {

            await new Promise(resolve => {
                setTimeout(resolve, 110);
            });

            if (await checkHealth015()) {

                return {
                    ok: true,
                    existing: false,
                    address: "ws://127.0.0.1:8080"
                };
            }
        }

        throw new Error(
            "Сервер не ответил. Проверь порт 8080."
        );
    }

    ipcMain.handle(
        "artsback:server:start",

        async event => {

            const frame = event.senderFrame;

            if (
                !frame ||
                frame !== event.sender.mainFrame ||
                frame.url !== expected015
            ) {

                return {
                    ok: false,
                    error: "Недопустимый источник запроса."
                };
            }

            try {

                if (!pending015) {

                    pending015 = startServer015()
                        .finally(() => {
                            pending015 = null;
                        });
                }

                return await pending015;

            } catch (error) {

                return {
                    ok: false,
                    error: error.message
                };
            }
        }
    );

    console.log(
        "[ARTSBACK] Local server manager ready."
    );
})();
