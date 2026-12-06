import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { Command } from "../type/command";
import { CoreClient } from "../client/client";
import AppLogger from "../client/appLogger";
import SeriesHelper from "../helpers/SeriesHelper";

export default class Series extends Command {
    constructor() {
        super();

        this.CommandBuilder = new SlashCommandBuilder()
            .setName("series")
            .setDescription("View details on a series")
            .addSubcommand(x =>
                x
                    .setName("view")
                    .setDescription("View a specifiic series by id")
                    .addStringOption(y =>
                        y
                            .setName("id")
                            .setDescription("The series id")
                            .setRequired(true))
                    .addBooleanOption(y =>
                        y
                            .setName("disable_colour_filter")
                            .setDescription("Show all cards in full colour")))
            .addSubcommand(x =>
                x
                    .setName("list")
                    .setDescription("List all series")
                    .addStringOption(y =>
                        y
                            .setName("filter")
                            .setDescription("Filter which series to show")
                            .addChoices({ name: "Unclaimed", value: "unclaimed" }))) as SlashCommandBuilder;
    }

    public override async execute(interaction: ChatInputCommandInteraction) {
        switch (interaction.options.getSubcommand()) {
        case "view":
            await this.ViewSeries(interaction);
            break;
        case "list":
            await this.ListSeries(interaction);
            break;
        default:
            AppLogger.LogWarn("Commands/Series", `Subcommand doesn't exist: ${interaction.options.getSubcommand()}`);
            await interaction.reply("Subcommand doesn't exist.");
        }
    }

    private async ViewSeries(interaction: ChatInputCommandInteraction) {
        const id = interaction.options.get("id");
        const disableColourFilter = interaction.options.getBoolean("disable_colour_filter") ?? false;

        await interaction.deferReply();

        if (!id) return;

        const series = CoreClient.Cards.find(x => x.id === Number(id.value));

        if (!series) {
            await interaction.followUp("Series not found.");
            return;
        }

        try {
            const embed = await SeriesHelper.GenerateSeriesViewPage(series.id, 0, interaction.user.id, disableColourFilter);

            await interaction.followUp({
                embeds: [ embed!.embed ],
                components: [ embed!.row ],
                files: [ embed!.image ]
            });
        } catch (e) {
            await interaction.followUp("An error has occured generating the series grid.");
            AppLogger.CatchError("Series", e);
        }
    }

    private async ListSeries(interaction: ChatInputCommandInteraction) {
        const filter = interaction.options.getString("filter");
        const unclaimedOnly = filter === "unclaimed";

        const embed = await SeriesHelper.GenerateSeriesListPage(0, interaction.user.id, unclaimedOnly);

        if (!embed) {
            await interaction.reply(unclaimedOnly
                ? "No series with unclaimed cards found."
                : "No series found.");
            return;
        }

        await interaction.reply({ embeds: [ embed.embed ], components: [ embed.row ]});
    }
}
