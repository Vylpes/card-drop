import { ButtonInteraction } from "discord.js";
import { CoreClient } from "../client";
import AppLogger from "../appLogger";
import ErrorMessages from "../../constants/ErrorMessages";
import ReplyWithError from "./helpers/ReplyWithError";

export default class Button {
    public static async onButtonClicked(interaction: ButtonInteraction) {
        const item = CoreClient.buttonEvents.find(x => x.ButtonId === interaction.customId.split(" ")[0]);

        if (!item) {
            await interaction.reply("Event not found");
            return;
        }

        try {
            await item.Event.execute(interaction);
        } catch (e) {
            AppLogger.LogError("Button", `Error occurred while executing event: ${interaction.customId}`);
            AppLogger.CatchError("Button", e);

            await ReplyWithError(interaction, "Button", ErrorMessages.GenericEventError);
        }
    }
}
