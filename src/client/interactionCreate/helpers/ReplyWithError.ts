import { ButtonInteraction, ChatInputCommandInteraction, StringSelectMenuInteraction } from "discord.js";
import AppLogger from "../../appLogger";

type RepliableInteraction = ChatInputCommandInteraction | ButtonInteraction | StringSelectMenuInteraction;

/**
 * Sends an error message to the user, picking the right method for the interaction's state:
 * - Not yet acknowledged: reply
 * - Already replied: followUp
 * - Deferred reply on a slash command: editReply (replaces the "thinking..." message)
 * - Deferred on a component: followUp (editReply would overwrite the message the component is on)
 *
 * Never throws. If sending the error fails (e.g. the interaction expired), that's logged instead.
 */
export default async function ReplyWithError(interaction: RepliableInteraction, label: string, message: string) {
    try {
        if (interaction.replied) {
            await interaction.followUp(message);
        } else if (interaction.deferred) {
            if (interaction.isChatInputCommand()) {
                await interaction.editReply(message);
            } else {
                await interaction.followUp(message);
            }
        } else {
            await interaction.reply(message);
        }
    } catch (e) {
        AppLogger.LogError(label, "Unable to send error message to user");
        AppLogger.CatchError(label, e);
    }
}
