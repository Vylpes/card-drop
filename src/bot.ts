import * as dotenv from "dotenv";
import { CoreClient } from "./client/client";
import { IntentsBitField } from "discord.js";
import Registry from "./registry";
import { existsSync } from "fs";
import { ExecException, exec } from "child_process";
import AppLogger from "./client/appLogger";

dotenv.config({ quiet: true });

const requiredConfigs: string[] = [
    "BOT_TOKEN",
    "BOT_VER",
    "BOT_AUTHOR",
    "BOT_OWNERID",
    "BOT_CLIENTID",
    "BOT_ENV",
    "BOT_ADMINS",
    "DATA_DIR",
    "DB_HOST",
    "DB_PORT",
    "DB_AUTH_USER",
    "DB_AUTH_PASS",
    "DB_SYNC",
    "DB_LOGGING",
    "EXPRESS_PORT"
];

requiredConfigs.forEach(config => {
    if (!process.env[config]) {
        throw new Error(`${config} is required in .env`);
    }
});

// Backstop: log unhandled promise rejections instead of letting Node exit the process.
// Handlers should catch their own errors; anything reaching here is a bug worth fixing.
process.on("unhandledRejection", (reason: unknown) => {
    const message = `Unhandled promise rejection: ${reason instanceof Error ? reason.stack : String(reason)}`;

    if (AppLogger.Logger) {
        AppLogger.LogError("Process", message);
    } else {
        console.error(message);
    }
});

const client = new CoreClient([
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMembers
]);

Registry.RegisterCommands();
Registry.RegisterButtonEvents();
Registry.RegisterStringDropdownEvents();

if (!existsSync(`${process.env.DATA_DIR}/cards`) && process.env.GDRIVESYNC_AUTO && process.env.GDRIVESYNC_AUTO === "true") {
    console.log("Card directory not found, syncing...");

    CoreClient.AllowDrops = false;

    exec(`rclone sync card-drop-gdrive: ${process.cwd()}/cards`, async (error: ExecException | null) => {
        if (error) {
            console.error(error.code);
            throw new Error(`Error while running sync command. Code: ${error.code}`);
        } else {
            console.log("Synced successfully.");
            CoreClient.AllowDrops = true;
        }
    });
}

client.start();