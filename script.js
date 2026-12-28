
// =====================================
// NOVA OS 3.0
// Main operating system engine
// =====================================

const desktop = document.getElementById("desktop");
const windowsArea = document.getElementById("windows");

let username = "User";
let zIndex = 20;
let windowCount = 0;
let recoveryActive = false;
let currentFolder = "C:/";
let dragData = null;

let installedApps = [
    "Files",
    "Browser",
    "Settings",
    "Store",
    "About"
];

// =====================================
// VIRTUAL FILE SYSTEM
// =====================================

const fileSystem = {
    "C:/": {
        type: "folder",
        children: [
            "Windows",
            "Users",
            "Program Files",
            "Readme.txt"
        ]
    },

    "C:/Windows": {
        type: "folder",
        children: [
            "System32",
            "Fonts",
            "Resources"
        ]
    },

    "C:/Windows/System32": {
        type: "folder",
        system: true,
        children: [
            "kernel.dll",
            "system.dll",
            "boot.exe",
            "drivers.dll",
            "explorer.exe"
        ]
    },

    "C:/Windows/System32/kernel.dll": {
        type: "file",
        system: true,
        content: "NOVA virtual kernel component."
    },

    "C:/Windows/System32/system.dll": {
        type: "file",
        system: true,
        content: "NOVA virtual system component."
    },

    "C:/Windows/System32/boot.exe": {
        type: "file",
        system: true,
        content: "NOVA virtual boot component."
    },

    "C:/Windows/System32/drivers.dll": {
        type: "file",
        system: true,
        content: "NOVA virtual drivers."
    },

    "C:/Windows/System32/explorer.exe": {
        type: "file",
        system: true,
        content: "NOVA virtual desktop component."
    },

    "C:/Windows/Fonts": {
        type: "folder",
        children: ["Arial.ttf", "Segoe.ttf"]
    },

    "C:/Windows/Fonts/Arial.ttf": {
        type: "file",
        content: "Arial font file."
    },

    "C:/Windows/Fonts/Segoe.ttf": {
        type: "file",
        content: "Segoe font file."
    },

    "C:/Windows/Resources": {
        type: "folder",
        children: ["Themes"]
    },

    "C:/Windows/Resources/Themes": {
        type: "folder",
        children: []
    },

    "C:/Users": {
        type: "folder",
        children: ["User"]
    },

    "C:/Users/User": {
        type: "folder",
        children: ["Desktop", "Documents", "Pictures"]
    },

    "C:/Users/User/Desktop": {
        type: "folder",
        children: []
    },

    "C:/Users/User/Documents": {
        type: "folder",
        children: ["Welcome.txt"]
    },

    "C:/Users/User/Documents/Welcome.txt": {
        type: "file",
        content: "Welcome to NOVA OS 3.0!"
    },

    "C:/Users/User/Pictures": {
        type: "folder",
        children: []
    },

    "C:/Program Files": {
        type: "folder",
        children: ["NOVA"]
    },

    "C:/Program Files/NOVA": {
        type: "folder",
        children: ["nova.exe"]
    },

    "C:/Program Files/NOVA/nova.exe": {
        type: "file",
        content: "NOVA OS application."
    },

    "C:/Readme.txt": {
        type: "file",
        content: "Welcome to NOVA OS 3.0!"
    }
};

// =====================================
// CLOCK
// =====================================

function updateClock() {
    const now = new Date();

    const time = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    document.getElementById("clock").textContent = time;
    document.getElementById("lockTime").textContent = time;

    document.getElementById("lockDate").textContent =
        now.toLocaleDateString([], {
            weekday: "long",
            month: "long",
            day: "numeric"
        });
}

setInterval(updateClock, 1000);
updateClock();

// =====================================
// LOGIN
// =====================================

function login() {
    const input = document.getElementById("username");

    if (input.value.trim()) {
        username = input.value.trim().slice(0, 24);
    }

    document.getElementById("startUsername").textContent = username;
    document.getElementById("lockScreen").style.display = "none";
}

document.getElementById("loginButton").addEventListener("click", login);

document.getElementById("username").addEventListener("keydown", event => {
    if (event.key === "Enter") login();
});

function lockPC() {
    document.getElementById("startMenu").style.display = "none";
    document.getElementById("lockScreen").style.display = "flex";
}

// =====================================
// START MENU
// =====================================

function toggleStart() {
    const menu = document.getElementById("startMenu");

    menu.style.display =
        menu.style.display === "block" ? "none" : "block";

    renderAppList();
}

function renderAppList() {
    const list = document.getElementById("appList");

    list.replaceChildren();

    const icons = {
        Files: "📁",
        Browser: "🌐",
        Settings: "⚙️",
        Store: "🛍️",
        About: "💻",
        Calculator: "🧮",
        Notepad: "📝",
        Music: "🎵",
        Photos: "🖼️",
        Calendar: "📅",
        Terminal: "⌨️"
    };

    installedApps.forEach(name => {
        const item = document.createElement("div");

        item.className = "app-entry";
        item.textContent = (icons[name] || "📦") + " " + name;

        item.onclick = () => openApp(name);

        list.appendChild(item);
    });
}

function filterApps() {
    const search =
        document.getElementById("appSearch").value.toLowerCase();

    document.querySelectorAll(".app-entry").forEach(item => {
        item.style.display =
            item.textContent.toLowerCase().includes(search)
                ? "flex"
                : "none";
    });
}

// =====================================
// WINDOW ENGINE
// =====================================

function openApp(name) {
    if (recoveryActive) return;

    if (!installedApps.includes(name)) {
        alert("This application is not installed.");
        return;
    }

    const id = "nova-window-" + (++windowCount);

    const win = document.createElement("div");

    win.className = "window";
    win.id = id;

    win.style.left = (Math.min(100 + (windowCount % 5) * 30, window.innerWidth - 290)) + "px";
    win.style.top = (Math.min(60 + (windowCount % 5) * 25, window.innerHeight - 240)) + "px";
    win.style.zIndex = ++zIndex;

    const header = document.createElement("div");
    header.className = "window-header";

    const title = document.createElement("span");
    title.textContent = name;

    const close = document.createElement("button");
    close.textContent = "✕";
    close.onclick = () => closeWindow(id);

    header.append(title, close);

    const content = document.createElement("div");
    content.className = "window-content";
    content.id = id + "-content";

    win.append(header, content);
    windowsArea.appendChild(win);

    header.addEventListener("pointerdown", event => {
        if (event.target.closest("button")) return;
        startDrag(event, id);
    });

    win.addEventListener("pointerdown", () => {
        win.style.zIndex = ++zIndex;
        updateTasks();
    });

    renderApp(name, content);

    document.getElementById("startMenu").style.display = "none";

    updateTasks();
}

function closeWindow(id) {
    document.getElementById(id)?.remove();
    updateTasks();
}

function updateTasks() {
    const area = document.getElementById("taskbarApps");

    area.replaceChildren();

    document.querySelectorAll(".window").forEach(win => {
        const title =
            win.querySelector(".window-header span").textContent;

        const button = document.createElement("button");

        button.className = "task-app";
        button.textContent = title;

        button.onclick = () => {
            if (win.style.display === "none") {
                win.style.display = "block";
            } else if (win.style.zIndex == zIndex) {
                win.style.display = "none";
            }

            win.style.zIndex = ++zIndex;
            updateTasks();
        };

        area.appendChild(button);
    });
}

// =====================================
// DRAG WINDOWS
// =====================================

function startDrag(event, id) {
    const win = document.getElementById(id);

    win.style.zIndex = ++zIndex;

    dragData = {
        win,
        startX: event.clientX,
        startY: event.clientY,
        left: win.offsetLeft,
        top: win.offsetTop
    };

    event.currentTarget.setPointerCapture(event.pointerId);
}

document.addEventListener("pointermove", event => {
    if (!dragData) return;

    const left =
        dragData.left + event.clientX - dragData.startX;

    const top =
        dragData.top + event.clientY - dragData.startY;

    dragData.win.style.left =
        Math.max(0, Math.min(left, innerWidth - 80)) + "px";

    dragData.win.style.top =
        Math.max(0, Math.min(top, innerHeight - 100)) + "px";
});

document.addEventListener("pointerup", () => {
    dragData = null;
});

document.addEventListener("pointercancel", () => {
    dragData = null;
});

// =====================================
// APP RENDERER
// =====================================

function renderApp(name, content) {
    switch (name) {
        case "Files":
            renderFiles(content);
            break;

        case "Browser":
            renderBrowser(content);
            break;

        case "Settings":
            renderSettings(content);
            break;

        case "Store":
            renderStore(content);
            break;

        case "About":
            content.innerHTML = `
                <h2>💻 NOVA OS</h2>
                <p>Version 3.0</p>
                <p>Welcome, ${escapeHTML(username)}.</p>
                <p>Operating system: NOVA Virtual OS</p>
                <p>Architecture: Browser-based</p>
                <p>System status: Normal</p>
            `;
            break;

        case "Calculator":
            renderCalculator(content);
            break;

        case "Notepad":
            renderNotepad(content);
            break;

        case "Music":
            renderMusic(content);
            break;

        case "Photos":
            renderPhotos(content);
            break;

        case "Calendar":
            renderCalendar(content);
            break;

        case "Terminal":
            renderTerminal(content);
            break;
    }
}

// =====================================
// FILE MANAGER
// =====================================

function renderFiles(content) {
    currentFolder = "C:/";

    content.innerHTML = `
        <h2>📁 File Explorer</h2>

        <div id="folderPath"></div>

        <div class="file-toolbar">
            <button id="backButton">← Back</button>
            <button id="newFileButton">+ File</button>
            <button id="newFolderButton">+ Folder</button>
            <button id="refreshFilesButton">↻ Refresh</button>
        </div>

        <div id="fileList"></div>
    `;

    content.querySelector("#backButton").onclick = goBack;
    content.querySelector("#newFileButton").onclick = createFile;
    content.querySelector("#newFolderButton").onclick = createFolder;
    content.querySelector("#refreshFilesButton").onclick = showFolder;

    showFolder();
}

function showFolder() {
    const folder = fileSystem[currentFolder];

    const list = document.getElementById("fileList");
    const pathLabel = document.getElementById("folderPath");

    if (!folder || folder.type !== "folder" || !list) return;

    pathLabel.textContent = currentFolder;
    list.replaceChildren();

    folder.children.forEach(name => {
        const path = currentFolder === "C:/"
            ? "C:/" + name
            : currentFolder + "/" + name;

        const item = fileSystem[path];

        if (!item) return;

        const row = document.createElement("div");
        row.className = "file-item";

        const label = document.createElement("span");
        label.className = "file-name";

        label.textContent =
            (item.type === "folder" ? "📁 " : "📄 ") + name;

        label.onclick = () => {
            if (item.type === "folder") {
                currentFolder = path;
                showFolder();
            } else {
                openFile(path);
            }
        };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.onclick = () => deleteFile(path);

        row.append(label, deleteButton);
        list.appendChild(row);
    });
}

function goBack() {
    if (currentFolder === "C:/") return;

    const lastSlash = currentFolder.lastIndexOf("/");

    currentFolder = currentFolder.substring(0, lastSlash);

    if (currentFolder === "C:") {
        currentFolder = "C:/";
    }

    showFolder();
}

function createFile() {
    const name = prompt("Enter a file name:");

    if (!validName(name)) return;

    const path = joinPath(currentFolder, name);

    if (fileSystem[path]) {
        alert("This file already exists.");
        return;
    }

    fileSystem[path] = {
        type: "file",
        content: ""
    };

    fileSystem[currentFolder].children.push(name);

    showFolder();
}

function createFolder() {
    const name = prompt("Enter a folder name:");

    if (!validName(name)) return;

    const path = joinPath(currentFolder, name);

    if (fileSystem[path]) {
        alert("This folder already exists.");
        return;
    }

    fileSystem[path] = {
        type: "folder",
        children: []
    };

    fileSystem[currentFolder].children.push(name);

    showFolder();
}

function validName(name) {
    return Boolean(
        name &&
        name.trim() &&
        name !== "." &&
        name !== ".." &&
        !/[\/\\:*?"<>|]/.test(name)
    );
}

function joinPath(parent, name) {
    return parent === "C:/"
        ? "C:/" + name
        : parent + "/" + name;
}

function openFile(path) {
    const file = fileSystem[path];

    if (!file || file.type !== "file") return;

    const result = prompt("Edit " + path, file.content);

    if (result !== null) {
        file.content = result;
    }
}

// =====================================
// FILE DELETION AND SYSTEM32 CRASH
// =====================================

function deleteFile(path) {
    const item = fileSystem[path];

    if (!item) return;

    if (!confirm("Permanently delete " + path + "?")) return;

    // SYSTEM32 PROTECTION TRIGGER
    const system32 = "C:/Windows/System32";

    if (
        path === system32 ||
        path.startsWith(system32 + "/")
    ) {
        triggerRecovery();
        return;
    }

    // Delete virtual files and folders
    function removeTree(target) {
        const entry = fileSystem[target];

        if (!entry) return;

        if (entry.type === "folder") {
            [...entry.children].forEach(child => {
                removeTree(joinPath(target, child));
            });
        }

        delete fileSystem[target];
    }

    removeTree(path);

    fileSystem[currentFolder].children =
        fileSystem[currentFolder].children.filter(name => {
            return joinPath(currentFolder, name) !== path;
        });

    showFolder();
}

// =====================================
// BLUE SCREEN AND RECOVERY
// =====================================

function triggerRecovery() {
    if (recoveryActive) return;

    recoveryActive = true;

    document.getElementById("desktop").style.display = "none";
    document.getElementById("lockScreen").style.display = "none";

    const blue = document.getElementById("blueScreen");

    blue.style.display = "flex";

    let progress = 0;

    const bar = document.getElementById("crashProgress");
    const text = document.getElementById("crashText");

    const timer = setInterval(() => {
        progress += 5;

        bar.style.width = progress + "%";

        text.textContent =
            "Collecting error information... " + progress + "%";

        if (progress >= 100) {
            clearInterval(timer);

            text.textContent = "Preparing recovery environment...";

            setTimeout(() => {
                blue.style.display = "none";

                document.getElementById("recoveryScreen").style.display =
                    "flex";

                showRecoveryMain();
            }, 1000);
        }
    }, 100);
}

function showRecoveryMain() {
    document.getElementById("repairPanel").innerHTML = "";

    document.getElementById("recoveryMain").style.display = "grid";
}

function continueNOVA() {
    alert(
        "NOVA cannot continue because critical system components are missing. Try Startup Repair or Reset NOVA."
    );
}

function showTroubleshoot() {
    document.getElementById("recoveryMain").style.display = "none";

    document.getElementById("repairPanel").innerHTML = `
        <h2>Troubleshoot</h2>
        <p>Reset your virtual PC or access advanced options.</p>

        <button onclick="showAdvanced()">Advanced options</button>
        <button onclick="resetNOVA()">Reset NOVA</button>
        <button onclick="showRecoveryMain()">Back</button>
    `;
}

function showAdvanced() {
    document.getElementById("recoveryMain").style.display = "none";

    document.getElementById("repairPanel").innerHTML = `
        <h2>Advanced options</h2>

        <button onclick="startupRepair()">Startup Repair</button>
        <button onclick="systemRestore()">System Restore</button>
        <button onclick="recoveryCommand()">Command Prompt</button>
        <button onclick="startupSettings()">Startup Settings</button>
        <button onclick="showTroubleshoot()">Back</button>
    `;
}

function startupRepair() {
    document.getElementById("repairPanel").innerHTML = `
        <h2>Startup Repair</h2>
        <p>Diagnosing your PC...</p>
        <p id="repairStatus">Checking virtual system files...</p>
    `;

    setTimeout(() => {
        const status = document.getElementById("repairStatus");

        if (status) {
            status.textContent =
                "Startup Repair couldn't repair your PC. A critical system component is missing.";
        }
    }, 2500);
}

function systemRestore() {
    document.getElementById("repairPanel").innerHTML = `
        <h2>System Restore</h2>
        <p>No restore points are currently available.</p>
        <button onclick="showAdvanced()">Back</button>
    `;
}

function startupSettings() {
    document.getElementById("repairPanel").innerHTML = `
        <h2>Startup Settings</h2>
        <p>Choose how NOVA should start.</p>
        <button onclick="resetNOVA()">Restart NOVA</button>
        <button onclick="showAdvanced()">Back</button>
    `;
}

function recoveryCommand() {
    document.getElementById("repairPanel").innerHTML = `
        <h2>Command Prompt</h2>
        <p>Virtual NOVA recovery console.</p>

        <input id="repairCommand" placeholder="Type help">

        <button onclick="runRecoveryCommand()">Run</button>

        <p id="commandOutput"></p>
    `;
}

function runRecoveryCommand() {
    const input =
        document.getElementById("repairCommand").value.trim();

    const output = document.getElementById("commandOutput");

    const commands = {
        help: "Available commands: help, status, version, exit",
        status: "System32: MISSING | Recovery: ACTIVE",
        version: "NOVA OS Recovery 3.0",
        exit: "Recovery console remains open. Use the recovery menu to continue."
    };

    output.textContent =
        commands[input.toLowerCase()] || "Unknown command.";
}

function resetNOVA() {
    if (confirm("Restore NOVA OS to its original state? All simulated changes will be reset.")) {
        location.reload();
    }
}

function turnOff() {
    document.body.innerHTML = `
        <div style="
            height:100vh;
            background:#000;
            color:white;
            display:flex;
            justify-content:center;
            align-items:center;
            font-family:Arial;
            text-align:center;
        ">
            <div>
                <h2>NOVA OS</h2>
                <p>Your virtual PC is shut down.</p>
                <button onclick="location.reload()"
                    style="padding:12px;margin-top:20px">
                    Restart
                </button>
            </div>
        </div>
    `;
}

// =====================================
// BROWSER
// =====================================

function renderBrowser(content) {
    content.innerHTML = `
        <h2>🌐 NOVA Browser</h2>
        <p>Search or enter a website address.</p>

        <input id="webAddress"
            placeholder="example.com"
            style="width:100%;padding:12px;margin:12px 0">

        <button onclick="browse()">Go →</button>

        <p id="browserResult"></p>
    `;

    content.querySelector("#webAddress").addEventListener(
        "keydown",
        event => {
            if (event.key === "Enter") browse();
        }
    );
}

function browse() {
    const input = document.getElementById("webAddress");

    if (!input) return;

    let url = input.value.trim();

    if (!url) return;

    if (!/^https?:\/\//i.test(url)) {
        url = "https://" + url;
    }

    try {
        const parsed = new URL(url);

        if (!["http:", "https:"].includes(parsed.protocol)) {
            throw new Error();
        }

        window.open(parsed.href, "_blank", "noopener,noreferrer");

        document.getElementById("browserResult").textContent =
            "Opening " + parsed.hostname;
    } catch {
        document.getElementById("browserResult").textContent =
            "Invalid website address.";
    }
}

// =====================================
// SETTINGS AND WALLPAPERS
// =====================================

function renderSettings(content) {
    content.innerHTML = `
        <h2>⚙️ Settings</h2>

        <h3>Personalization</h3>
        <p>Choose a wallpaper:</p>

        <button onclick="setTheme(1)">Midnight</button>
        <button onclick="setTheme(2)">Ocean</button>
        <button onclick="setTheme(3)">Purple</button>
        <button onclick="setTheme(4)">Sunset</button>

        <hr style="margin:20px 0;opacity:.2">

        <h3>System information</h3>
        <p>Device: NOVA Virtual PC</p>
        <p>Version: 3.0</p>
        <p>Architecture: Browser-based</p>
        <p>Account: ${escapeHTML(username)}</p>

        <button onclick="lockPC()">Lock device</button>
    `;
}

function setTheme(theme) {
    const backgrounds = {
        1: "radial-gradient(circle at 70% 40%,#2866b5,transparent 40%),linear-gradient(135deg,#080d20,#14264b,#07101e)",
        2: "linear-gradient(135deg,#006b83,#123d85,#07152c)",
        3: "linear-gradient(135deg,#24104f,#813bba,#110d2c)",
        4: "linear-gradient(135deg,#e56b42,#a52d73,#21103c)"
    };

    desktop.style.background = backgrounds[theme];
}

// =====================================
// APP STORE
// =====================================

const storeApps = [
    { name: "Calculator", icon: "🧮" },
    { name: "Notepad", icon: "📝" },
    { name: "Music", icon: "🎵" },
    { name: "Photos", icon: "🖼️" },
    { name: "Calendar", icon: "📅" },
    { name: "Terminal", icon: "⌨️" }
];

function renderStore(content) {
    content.innerHTML = `
        <h2>🛍️ NOVA App Store</h2>
        <p>Install applications for your desktop.</p>
        <div id="storeApps"></div>
    `;

    const list = content.querySelector("#storeApps");

    storeApps.forEach(app => {
        const item = document.createElement("div");
        item.className = "store-item";

        const title = document.createElement("h3");
        title.textContent = app.icon + " " + app.name;

        const button = document.createElement("button");

        const installed = installedApps.includes(app.name);

        button.textContent = installed ? "Installed" : "Install";
        button.disabled = installed;

        button.onclick = () => {
            installedApps.push(app.name);
            button.textContent = "Installed";
            button.disabled = true;
            renderAppList();
        };

        item.append(title, button);
        list.appendChild(item);
    });
}

// =====================================
// CALCULATOR
// =====================================

function renderCalculator(content) {
    content.innerHTML = `
        <h2>🧮 Calculator</h2>

        <input id="calcA" type="number" placeholder="First number">
        <select id="calcOperation">
            <option value="+">+</option>
            <option value="-">−</option>
            <option value="*">×</option>
            <option value="/">÷</option>
        </select>
        <input id="calcB" type="number" placeholder="Second number">

        <button onclick="calculate()">Calculate</button>

        <h3 id="calcResult">Result: </h3>
    `;
}

function calculate() {
    const a = Number(document.getElementById("calcA").value);
    const b = Number(document.getElementById("calcB").value);
    const op = document.getElementById("calcOperation").value;

    if (
        document.getElementById("calcA").value === "" ||
        document.getElementById("calcB").value === ""
    ) return;

    let result;

    if (op === "+") result = a + b;
    if (op === "-") result = a - b;
    if (op === "*") result = a * b;
    if (op === "/") result = b === 0 ? "Cannot divide by zero" : a / b;

    document.getElementById("calcResult").textContent =
        "Result: " + result;
}

// =====================================
// NOTEPAD
// =====================================

function renderNotepad(content) {
    content.innerHTML = `
        <h2>📝 NOVA Notepad</h2>

        <textarea class="notepad-area"
            placeholder="Start typing..."></textarea>

        <p>Notes are stored in this window only.</p>
    `;
}

// =====================================
// MUSIC
// =====================================

function renderMusic(content) {
    content.innerHTML = `
        <h2>🎵 NOVA Music</h2>
        <p>Your music workspace.</p>
        <p>Music player interface coming soon.</p>
        <button onclick="alert('No audio tracks have been added yet.')">
            Open player
        </button>
    `;
}

// =====================================
// PHOTOS
// =====================================

function renderPhotos(content) {
    content.innerHTML = `
        <h2>🖼️ NOVA Photos</h2>
        <p>Your virtual picture library.</p>
        <p>There are currently no photos.</p>
    `;
}

// =====================================
// CALENDAR
// =====================================

function renderCalendar(content) {
    content.innerHTML = `
        <h2>📅 Calendar</h2>
        <h3>${new Date().toLocaleDateString([], {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        })}</h3>
        <p>Welcome to your NOVA calendar.</p>
    `;
}

// =====================================
// TERMINAL
// =====================================

function renderTerminal(content) {
    content.innerHTML = `
        <h2>⌨️ NOVA Terminal</h2>

        <div id="terminalOutput"
            style="background:#080d16;padding:12px;min-height:160px;
            font-family:monospace;white-space:pre-wrap">
NOVA OS Terminal [Version 3.0]
Type help for commands.
        </div>

        <input id="terminalInput"
            placeholder="Enter command..."
            style="width:100%;padding:12px;margin-top:10px">

        <button onclick="runTerminal()">Run</button>
    `;

    content.querySelector("#terminalInput").addEventListener(
        "keydown",
        event => {
            if (event.key === "Enter") runTerminal();
        }
    );
}

function runTerminal() {
    const input = document.getElementById("terminalInput");
    const output = document.getElementById("terminalOutput");

    if (!input || !output) return;

    const command = input.value.trim().toLowerCase();

    const commands = {
        help: "Commands: help, ver, dir, date, whoami, systeminfo, clear",
        ver: "NOVA OS Version 3.0",
        dir: Object.keys(fileSystem).join("\n"),
        date: new Date().toString(),
        whoami: username,
        systeminfo: "NOVA Virtual PC | Browser-based OS | Version 3.0",
        clear: ""
    };

    if (command === "clear") {
        output.textContent = "";
    } else {
        output.textContent +=
            "\n\n> " + command + "\n" +
            (commands[command] || "Unknown command. Type help.");
    }

    input.value = "";
}

// =====================================
// SECURITY / HTML ESCAPING
// =====================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// =====================================
// INITIALIZE NOVA
// =====================================

renderAppList();

console.log("NOVA OS 3.0 initialized.");
