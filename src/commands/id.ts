import { ChatInputCommandInteraction, DiscordAPIError, SlashCommandBuilder } from "discord.js";
import { Command } from "../type/command";
import { CoreClient } from "../client/client";
import Inventory from "../database/entities/app/Inventory";
import AppLogger from "../client/appLogger";
import DropEmbedHelper from "../helpers/DropHelpers/DropEmbedHelper";
import CardImageHelper from "../helpers/CardImageHelper";
import ErrorMessages from "../constants/ErrorMessages";

export default class Id extends Command {
    constructor() {
        super();

        this.CommandBuilder = new SlashCommandBuilder()
            .setName("id")
            .setDescription("View a specific command by its id")
            .addStringOption(x =>
                x
                    .setName("cardnumber")
                    .setDescription("The card number to view")
                    .setRequired(true));
    }

    public override async execute(interaction: ChatInputCommandInteraction) {
        const cardNumber = interaction.options.get("cardnumber");

        AppLogger.LogSilly("Commands/Id", `Parameters: cardNumber=${cardNumber?.value}`);

        if (!cardNumber || !cardNumber.value) {
            await interaction.reply("Card number is required.");
            return;
        }

        const card = CoreClient.Cards
            .flatMap(x => x.cards)
            .find(x => x.id === cardNumber.value);

        if (!card) {
            await interaction.reply("Card not found.");
            return;
        }

        await interaction.deferReply();

        try {
            const series = CoreClient.Cards
                .find(x => x.cards.includes(card))!;

            const cardImage = CardImageHelper.GetCardImage(card.path);

            if (!cardImage) {
                await interaction.editReply(ErrorMessages.CardImageUnavailable);
                return;
            }

            const inventory = await Inventory.FetchOneByCardNumberAndUserId(interaction.user.id, card.id);
            const quantityClaimed = inventory ? inventory.Quantity : 0;

            const embed = DropEmbedHelper.GenerateDropEmbed({ card, series }, quantityClaimed, cardImage.imageFileName);

            await interaction.editReply({
                embeds: [ embed ],
                files: cardImage.files,
            });
        } catch (e) {
            AppLogger.LogError("Commands/Id", `Error sending view for card ${card.id}: ${e}`);

            if (e instanceof DiscordAPIError) {
                await interaction.editReply(`Unable to show this card. Please try again, and report this if it keeps happening. Code: ${e.code}.`);
            } else {
                await interaction.editReply("Unable to show this card. Please try again, and report this if it keeps happening. Code: UNKNOWN.");
            }
        }
    }
}
