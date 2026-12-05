import { Interaction } from "discord.js";
import ChatInputCommand from "./interactionCreate/ChatInputCommand";
import Button from "./interactionCreate/Button";
import AppLogger from "./appLogger";
import NewUserDiscovery from "./interactionCreate/middleware/NewUserDiscovery";
import StringDropdown from "./interactionCreate/StringDropdown";

export class Events {
    public async onInteractionCreate(interaction: Interaction) {
        if (!interaction.guildId) return;

        try {
            await NewUserDiscovery(interaction);

            if (interaction.isChatInputCommand()) {
                await ChatInputCommand.onChatInput(interaction);
            }

            if (interaction.isButton()) {
                await Button.onButtonClicked(interaction);
            }

            if (interaction.isStringSelectMenu()) {
                await StringDropdown.onStringDropdownSelected(interaction);
            }
        } catch (e) {
            AppLogger.LogError("Events/InteractionCreate", "Unhandled error while handling interaction");
            AppLogger.CatchError("Events/InteractionCreate", e);
        }
    }

    // Emit when bot is logged in and ready to use
    public onReady() {
        AppLogger.LogInfo("Client", "Ready");
    }
}
