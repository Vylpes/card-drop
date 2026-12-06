import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { Command } from "../../type/command";
import Inventory from "../../database/entities/app/Inventory";
import { v4 } from "uuid";
import { CoreClient } from "../../client/client";
import DropEmbedHelper from "../../helpers/DropHelpers/DropEmbedHelper";
import AppLogger from "../../client/appLogger";
import CardImageHelper from "../../helpers/CardImageHelper";
import ErrorMessages from "../../constants/ErrorMessages";

export default class Dropnumber extends Command {
    constructor() {
        super();

        this.CommandBuilder = new SlashCommandBuilder()
            .setName("dropnumber")
            .setDescription("(TEST) Summon a specific card")
            .addStringOption(x =>
                x
                    .setName("cardnumber")
                    .setDescription("The card number to summon")
                    .setRequired(true));
    }

    public override async execute(interaction: ChatInputCommandInteraction) {
        const cardNumber = interaction.options.get("cardnumber");

        if (!cardNumber || !cardNumber.value) {
            await interaction.reply("Card Number is required");
            return;
        }

        const card = CoreClient.Cards
            .flatMap(x => x.cards)
            .find(x => x.id === cardNumber.value);

        if (!card) {
            await interaction.reply("Card not found");
            return;
        }

        const claimId = v4();
        await interaction.deferReply();

    try {
        const cardImage = CardImageHelper.GetCardImage(card.path);

        if (!cardImage) {
            await interaction.editReply(ErrorMessages.CardImageUnavailable);
            return;
        }

        const { files, imageFileName } = cardImage;

        const series = CoreClient.Cards
            .find(x => x.cards.includes(card))!;

        const inventory = await Inventory.FetchOneByCardNumberAndUserId(interaction.user.id, card.id);
        const quantityClaimed = inventory ? inventory.Quantity : 0;

        const embed = DropEmbedHelper.GenerateDropEmbed({ card, series }, quantityClaimed, imageFileName);

        const row = DropEmbedHelper.GenerateDropButtons({ card, series }, claimId, interaction.user.id);

        await interaction.editReply({
            embeds: [ embed ],
            files: files,
            components: [ row ]
        });
        } catch (e) {
            AppLogger.CatchError("Dropnumber", e);
            await interaction.editReply("Unable to send next drop. Please try again, and report this if it keeps happening");
        }
    }
}