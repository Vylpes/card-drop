import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { Command } from "../../type/command";
import { CardRarity, CardRarityChoices, CardRarityParse } from "../../constants/CardRarity";
import Inventory from "../../database/entities/app/Inventory";
import { v4 } from "uuid";
import GetCardsHelper from "../../helpers/DropHelpers/GetCardsHelper";
import DropEmbedHelper from "../../helpers/DropHelpers/DropEmbedHelper";
import AppLogger from "../../client/appLogger";
import CardImageHelper from "../../helpers/CardImageHelper";
import ErrorMessages from "../../constants/ErrorMessages";

export default class Droprarity extends Command {
    constructor() {
        super();

        this.CommandBuilder = new SlashCommandBuilder()
            .setName("droprarity")
            .setDescription("(TEST) Summon a random card of a specific rarity")
            .addStringOption(x =>
                x
                    .setName("rarity")
                    .setDescription("The rarity you want to summon")
                    .setRequired(true)
                    .setChoices(CardRarityChoices));
    }

    public override async execute(interaction: ChatInputCommandInteraction) {
        const rarity = interaction.options.get("rarity");

        if (!rarity || !rarity.value) {
            await interaction.reply("Rarity is required");
            return;
        }

        const rarityType = CardRarityParse(rarity.value.toString());

        if (rarityType === CardRarity.Unknown) {
            await interaction.reply("Invalid rarity");
            return;
        }

        const card = GetCardsHelper.GetRandomCardByRarity(rarityType);

        if (!card) {
            await interaction.reply("Card not found");
            return;
        }

        const claimId = v4();
        await interaction.deferReply();

        try {
            const cardImage = CardImageHelper.GetCardImage(card.card.path);

            if (!cardImage) {
                await interaction.editReply(ErrorMessages.CardImageUnavailable);
                return;
            }

            const { files, imageFileName } = cardImage;

            const inventory = await Inventory.FetchOneByCardNumberAndUserId(interaction.user.id, card.card.id);
            const quantityClaimed = inventory ? inventory.Quantity : 0;

            const embed = DropEmbedHelper.GenerateDropEmbed(card, quantityClaimed, imageFileName);

            const row = DropEmbedHelper.GenerateDropButtons(card, claimId, interaction.user.id);

            await interaction.editReply({
                embeds: [ embed ],
                files: files,
                components: [ row ]
            });
        } catch (e) {
            AppLogger.CatchError("Droprarity", e);
            await interaction.editReply("Unable to send next drop. Please try again, and report this if it keeps happening");
        }
    }
}