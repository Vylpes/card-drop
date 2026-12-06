import {StringSelectMenuInteraction} from "discord.js";
import {CoreClient} from "../client";
import AppLogger from "../appLogger";
import ErrorMessages from "../../constants/ErrorMessages";
import ReplyWithError from "./helpers/ReplyWithError";

export default class StringDropdown {
    public static async onStringDropdownSelected(interaction: StringSelectMenuInteraction) {
        const item = CoreClient.stringDropdowns.find(x => x.DropdownId === interaction.customId.split(" ")[0]);

        if (!item) {
            await interaction.reply("Event not found");
            return;
        }

        try {
            await item.Event.execute(interaction);
        } catch (e) {
            AppLogger.LogError("StringDropdown", `Error occurred while executing event: ${interaction.customId}`);
            AppLogger.CatchError("StringDropdown", e);

            await ReplyWithError(interaction, "StringDropdown", ErrorMessages.GenericEventError);
        }
    }
}
