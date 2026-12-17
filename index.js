const http = require("http");
const { Client, RichPresence } = require("discord.js-selfbot-v13");
const config = require("./config.js");

const client = new Client({
    checkUpdate: false,
    presence: {
        status: config.status || "online",
        afk: true
    }
});

// تثبيت وقت البداية لكي لا يعود للصفر مع كل تحديث
const startTime = Date.now();

// سيرفر HTTP بسيط لإرضاء Render Web Service
const PORT = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("RPC is running");
});

server.on("error", (err) => {
    console.error("HTTP server error:", err);
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`HTTP server listening on port ${PORT}`);
});

client.on("ready", async () => {
    console.log(`Logged in successfully as ${client.user.tag}!`);

    const updateActivity = async () => {
        try {
            if (config.mode === "game" && config.game) {
                const gameConfig = config.game;

                const rpc = new RichPresence(client)
                    .setApplicationId(gameConfig.applicationID)
                    .setType("PLAYING")
                    .setName(gameConfig.name)
                    .setDetails(gameConfig.details)
                    .setState(gameConfig.state);

                // استخدام الوقت الثابت لتجنب إعادة التعيين
                rpc.setStartTimestamp(startTime);

                await client.user.setActivity(rpc);
            }
        } catch (e) {
            console.error("Error updating presence:", e);
        }
    };

    await updateActivity();
    setInterval(updateActivity, 15000);

    console.log("Rich Presence is active with stable timer!");
});

client.login(config.token).catch((err) => {
    console.error("Login failed:", err);
});
