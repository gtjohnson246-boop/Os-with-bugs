
function toggleStart() {
    const menu = document.getElementById("start-menu");

    menu.style.display =
        menu.style.display === "block" ? "none" : "block";
}

function openApp(name) {
    const win = document.getElementById("window");
    const title = document.getElementById("window-title");
    const content = document.getElementById("window-content");

    title.textContent = name;

    const apps = {
        "Files": "<h2>📁 File Manager</h2><p>Your files will appear here.</p>",
        "Browser": "<h2>🌐 NOVA Browser</h2><input placeholder='Search the web...' style='padding:12px;width:100%;margin-top:15px;'>",
        "Settings": "<h2>⚙️ Settings</h2><p>System settings</p><p>Version: 1.0</p>",
        "About NOVA": "<h2>💻 NOVA OS</h2><p>Welcome to NOVA OS.</p><p>Version 1.0.0</p><p>Built with HTML, CSS and JavaScript.</p>"
    };

    content.innerHTML = apps[name] || "<h2>App not found</h2>";

    win.style.display = "block";
    document.getElementById("start-menu").style.display = "none";
}

function closeApp() {
    document.getElementById("window").style.display = "none";
}

function updateClock() {
    const now = new Date();

    document.getElementById("clock").textContent =
        now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
}

setInterval(updateClock, 1000);
updateClock();
