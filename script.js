// NOVA OS ENGINE
// All files and system failures are simulated in-browser.

const desktop = document.getElementById("desktop");
const windowsArea = document.getElementById("windows");

let zIndex = 20;
let windowCount = 0;
let installedApps = ["Files", "Browser", "Settings", "Store", "About"];
let currentFolder = "C:/";
let username = "User";
let recoveryActive = false;

// VIRTUAL FILE SYSTEM
const fileSystem = {
    "C:/": {
        type: "folder",
        children: ["Windows", "Users", "Program Files", "Readme.txt"]
    },
    "C:/Windows": {
        type: "folder",
        children: ["System32", "Fonts", "Resources"]
    },
    "C:/Windows/System32": {
        type: "folder",
        system: true,
        children: ["kernel.dll", "system.dll", "boot.exe"]
    },
    "C:/Windows/Fonts": {
        type: "folder",
        children: ["Arial.ttf", "Segoe.ttf"]
    },
    "C:/Windows/Resources": {
        type: "folder",
        children: ["Themes"]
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
    "C:/Readme.txt": {
        type: "file",
        content: "Welcome to NOVA OS!"
    },
    "C:/Users/User/Documents/Welcome.txt": {
        type: "file",
        content: "Welcome to your new desktop."
    }
};

// CLOCK
function updateClock() {
    const now = new Date();

    const time = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    document.getElementById("clock").textContent = time;
    document.getElementById("lockTime").textContent = time;
}

setInterval(updateClock, 1000);
updateClock();

// LOGIN
function login() {
    const entered = document.getElementById("username").value.trim();

    if (entered) username = entered;

    document.getElementById("lockScreen").style.display = "none";
}

function lockPC() {
    document.getElementById("startMenu").style.display = "none";
    document.getElementById("lockScreen").style.display = "flex";
}

// START MENU
function toggleStart() {
    const menu = document.getElementById("startMenu");

    menu.style.display =
        menu.style.display === "block" ? "none" : "block";

    renderAppList();
}

function renderAppList() {
    document.getElementById("appList").innerHTML =
        installedApps.map(app =>
            `<div class="app-entry" onclick="openApp('${app}')">📦 ${app}</div>`
        ).join("");
}

function filterApps() {
    const search = document.getElementById("appSearch").value.toLowerCase();

    document.querySelectorAll(".app-entry").forEach(item => {
        item.style.display =
            item.textContent.toLowerCase().includes(search) ? "block" : "none";
    });
}

// WINDOW SYSTEM
function openApp(name) {
    if (recoveryActive) return;

    if (!installedApps.includes(name)) {
        alert("This app is not installed.");
        return;
    }

    const id = "window-" + (++windowCount);

    const win = document.createElement("div");
    win.className = "window";
    win.id = id;

    win.style.left = (100 + (windowCount % 5) * 30) + "px";
    win.style.top = (60 + (windowCount % 5) * 25) + "px";
    win.style.zIndex = ++zIndex;

    win.innerHTML = `
        <div class="window-header" onpointerdown="startDrag(event, '${id}')">
            <span>${name}</span>
            <button onclick="closeWindow('${id}')">✕</button>
        </div>
        <div class="window-content" id="${id}-content"></div>
    `;

    windowsArea.appendChild(win);

    win.addEventListener("pointerdown", () => {
        win.style.zIndex = ++zIndex;
        updateTasks();
    });

    const content = document.getElementById(id + "-content");

    switch(name) {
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
                <h2>NOVA OS</h2>
                <p>Version 2.0</p>
                <p>Built with HTML, CSS and JavaScript.</p>
                <p>Welcome, ${escapeHTML(username)}.</p>
            `;
            break;
        default:
            content.innerHTML = `<h2>${escapeHTML(name)}</h2>
            <p>Welcome to ${escapeHTML(name)}!</p>`;
    }

    document.getElementById("startMenu").style.display = "none";
    updateTasks();
}

function closeWindow(id) {
    document.getElementById(id)?.remove();
    updateTasks();
}

function updateTasks() {
    const area = document.getElementById("taskbarApps");

    area.innerHTML = "";

    document.querySelectorAll(".window").forEach(win => {
        const title = win.querySelector(".window-header span").textContent;

        const button = document.createElement("button");
        button.className = "task-app";
        button.textContent = title;

        button.onclick = () => {
            win.style.display = "block";
            win.style.zIndex = ++zIndex;
        };

        area.appendChild(button);
    });
}

// DRAG WINDOWS
let dragData = null;

function startDrag(event, id) {
    if (event.target.tagName === "BUTTON") return;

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

    dragData.win.style.left =
        Math.max(0, dragData.left + event.clientX - dragData.startX) + "px";

    dragData.win.style.top =
        Math.max(0, dragData.top + event.clientY - dragData.startY) + "px";
});

document.addEventListener("pointerup", () => {
    dragData = null;
});

// FILE MANAGER
function renderFiles(content) {
    currentFolder = "C:/";

    content.innerHTML = `
        <h2>📁 NOVA File Explorer</h2>
        <p id="folderPath"></p>

        <div class="file-toolbar">
            <button onclick="goBack()">← Back</button>
            <button onclick="createFile()">+ New file</button>
            <button onclick="createFolder()">+ New folder</button>
        </div>

        <div id="fileList"></div>
    `;

    showFolder();
}

function showFolder() {
    const folder = fileSystem[currentFolder];
    const list = document.getElementById("fileList");

    if (!folder || folder.type !== "folder") return;

    document.getElementById("folderPath").textContent = currentFolder;

    list.innerHTML = "";

    folder.children.forEach(name => {
        const path = currentFolder === "C:/"
            ? "C:/" + name
            : currentFolder + "/" + name;

        const item = fileSystem[path];

        if (!item) return;

        const row = document.createElement("div");
        row.className = "file-item";

        const label = document.createElement("span");
        label.textContent = (item.type === "folder" ? "📁 " : "📄 ") + name;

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

    currentFolder = currentFolder.substring(
        0, currentFolder.lastIndexOf("/")
    );

    if (currentFolder === "C:") currentFolder = "C:/";

    showFolder();
}

function createFile() {
    const name = prompt("Enter file name:");

    if (!name || name.includes("/") || name.includes("\\")) return;

    const path = currentFolder === "C:/"
        ? "C:/" + name
        : currentFolder + "/" + name;

    if (fileSystem[path]) return alert("Already exists.");

    fileSystem[path] = {
        type: "file",
        content: ""
    };

    fileSystem[currentFolder].children.push(name);
    showFolder();
}

function createFolder() {
    const name = prompt("Enter folder name:");

    if (!name || name.includes("/") || name.includes("\\")) return;

    const path = currentFolder === "C:/"
        ? "C:/" + name
        : currentFolder + "/" + name;

    if (fileSystem[path]) return alert("Already exists.");

    fileSystem[path] = {
        type: "folder",
        children: []
    };

    fileSystem[currentFolder].children.push(name);
    showFolder();
}

function openFile(path) {
    const file = fileSystem[path];

    if (!file || file.type !== "file") return;

    const content = prompt("Edit file contents:", file.content);

    if (content !== null) file.content = content;
}

function deleteFile(path) {
    const item = fileSystem[path];

    if (!item) return;

    if (!confirm("Permanently delete " + path + "?")) return;

    // Simulated critical system failure
    if (path === "C:/Windows/System32") {
        delete fileSystem[path];

        triggerRecovery();
        return;
    }

    if (path.startsWith("C:/Windows/System32/")) {
        delete fileSystem[path];
        fileSystem["C:/Windows/System32"].children =
            fileSystem["C:/Windows/System32"].children
            .filter(name => "C:/Windows/System32/" + name !== path);

        showFolder();
        return;
    }

    // Remove virtual folder contents recursively
    function removeTree(target) {
        const entry = fileSystem[target];

        if (!entry) return;

        if (entry.type === "folder") {
            [...entry.children].forEach(child => {
                const childPath = target === "C:/"
                    ? "C:/" + child
                    : target + "/" + child;

                removeTree(childPath);
            });
        }

        delete fileSystem[target];
    }

    removeTree(path);

    fileSystem[currentFolder].children =
        fileSystem[currentFolder].children.filter(name => {
            const childPath = currentFolder === "C:/"
                ? "C:/" + name
                : currentFolder + "/" + name;

            return childPath !== path;
        });

    showFolder();
}

// RECOVERY SIMULATION
function triggerRecovery() {
    recoveryActive = true;

    document.getElementById("desktop").style.display = "none";

    const screen = document.getElementById("recoveryScreen");
    screen.style.display = "flex";

    let progress = 0;

    const bar = document.getElementById("recoveryProgress");
    const text = document.getElementById("recoveryText");

    const interval = setInterval(() => {
        progress += 5;

        bar.style.width = progress + "%";
        text.textContent =
            "Collecting error information... " + progress + "%";

        if (progress >= 100) {
            clearInterval(interval);
            text.textContent = "Recovery options are available.";
        }
    }, 150);
}

function recoverSystem() {
    if (!confirm("Restore NOVA OS to its original simulated state?")) return;

    location.reload();
}

// BROWSER
function renderBrowser(content) {
    content.innerHTML = `
        <h2>🌐 NOVA Browser</h2>
        <p>Enter a website address:</p>
        <input id="webAddress" placeholder="https://example.com"
        style="width:100%;padding:12px;margin:12px 0;">
        <button onclick="browse()">Go</button>
        <div id="browserResult" style="margin-top:15px;"></div>
    `;
}

function browse() {
    const input = document.getElementById("webAddress").value.trim();

    if (!input) return;

    let url = input;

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
            "Opened " + parsed.hostname;
    } catch {
        document.getElementById("browserResult").textContent =
            "Invalid web address.";
    }
}

// SETTINGS
function renderSettings(content) {
    content.innerHTML = `
        <h2>⚙️ NOVA Settings</h2>

        <h3>Personalization</h3>
        <p>Choose your wallpaper:</p>

        <button onclick="setTheme(1)">Midnight</button>
        <button onclick="setTheme(2)">Ocean</button>
        <button onclick="setTheme(3)">Purple</button>
        <button onclick="setTheme(4)">Sunset</button>

        <hr style="margin:20px 0;opacity:.2">

        <h3>System</h3>
        <p>Device: NOVA Virtual PC</p>
        <p>Version: 2.0</p>
        <p>System status: Normal</p>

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

// APP STORE
const storeApps = [
    {name: "Calculator", icon: "🧮"},
    {name: "Notepad", icon: "📝"},
    {name: "Music", icon: "🎵"},
    {name: "Photos", icon: "🖼️"},
    {name: "Terminal", icon: "⌨️"},
    {name: "Calendar", icon: "📅"}
];

function renderStore(content) {
    content.innerHTML = `
        <h2>🛍️ NOVA App Store</h2>
        <p>Discover new applications.</p>
        <div id="storeApps"></div>
    `;

    const list = document.getElementById("storeApps");

    storeApps.forEach(app => {
        const item = document.createElement("div");
        item.className = "store-item";

        const title = document.createElement("h3");
        title.textContent = app.icon + " " + app.name;

        const button = document.createElement("button");
        button.textContent = installedApps.includes(app.name)
            ? "Installed"
            : "Install";

        button.disabled = installedApps.includes(app.name);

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

// EXTRA APPS
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function openExtraApp(name) {
    if (name === "Calculator") {
        const content = document.createElement("div");
        content.innerHTML = `
            <h2>Calculator</h2>
            <input id="calcInput" placeholder="Example: 5+5">
            <button onclick="calculate()">=</button>
            <p id="calcResult"></p>
        `;

        return content;
    }

    if (name === "Notepad") {
        const content = document.createElement("div");
        content.innerHTML = `
            <h2>Notepad</h2>
            <textarea style="width:100%;height:220px"
            placeholder="Start typing..."></textarea>
        `;

        return content;
    }

    return null;
}

// INITIALIZATION
renderAppList();
