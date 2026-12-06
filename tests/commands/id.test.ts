import { ChatInputCommandInteraction } from "discord.js";
import Id from "../../src/commands/id";
import GenerateCommandInteractionMock from "../__functions__/discord.js/GenerateCommandInteractionMock";
import { ChatInputCommandInteraction as ChatInputCommandInteractionMock } from "../__types__/discord.js";
import { CoreClient } from "../../src/client/client";
import Inventory from "../../src/database/entities/app/Inventory";
import DropEmbedHelper from "../../src/helpers/DropHelpers/DropEmbedHelper";
import CardImageHelper from "../../src/helpers/CardImageHelper";
import ErrorMessages from "../../src/constants/ErrorMessages";
import { SeriesMetadata } from "../../src/contracts/SeriesMetadata";

jest.mock("../../src/client/appLogger");
jest.mock("../../src/database/entities/app/Inventory");
jest.mock("../../src/helpers/DropHelpers/DropEmbedHelper");
jest.mock("../../src/helpers/CardImageHelper");

const card = { id: "1001", name: "Card", path: "SERIES/BRONZE/1001.png" };
const series = { id: 1, name: "Series", cards: [ card ] } as unknown as SeriesMetadata;

let interaction: ChatInputCommandInteractionMock;

beforeEach(() => {
    jest.resetAllMocks();

    CoreClient.Cards = [ series ];

    interaction = GenerateCommandInteractionMock();
    interaction.options.get = jest.fn().mockReturnValue({ value: "1001" });

    (Inventory.FetchOneByCardNumberAndUserId as jest.Mock).mockResolvedValue({ Quantity: 2 });
    (DropEmbedHelper.GenerateDropEmbed as jest.Mock).mockReturnValue({ type: "Embed" });
});

describe("execute", () => {
    describe("GIVEN the card image exists", () => {
        test("EXPECT the card to be shown with its image", async () => {
            const files = [ { name: "1001.png" } ];
            (CardImageHelper.GetCardImage as jest.Mock).mockReturnValue({ files, imageFileName: "1001.png" });

            await new Id().execute(interaction as unknown as ChatInputCommandInteraction);

            expect(interaction.deferReply).toHaveBeenCalledTimes(1);
            expect(CardImageHelper.GetCardImage).toHaveBeenCalledWith(card.path);
            expect(DropEmbedHelper.GenerateDropEmbed).toHaveBeenCalledWith({ card, series }, 2, "1001.png");
            expect(interaction.editReply).toHaveBeenCalledWith({
                embeds: [ { type: "Embed" } ],
                files,
            });
        });
    });

    describe("GIVEN the card image is missing", () => {
        test("EXPECT a safe error reply and no throw", async () => {
            (CardImageHelper.GetCardImage as jest.Mock).mockReturnValue(undefined);

            await expect(new Id().execute(interaction as unknown as ChatInputCommandInteraction)).resolves.toBeUndefined();

            expect(interaction.deferReply).toHaveBeenCalledTimes(1);
            expect(interaction.editReply).toHaveBeenCalledTimes(1);
            expect(interaction.editReply).toHaveBeenCalledWith(ErrorMessages.CardImageUnavailable);
            expect(Inventory.FetchOneByCardNumberAndUserId).not.toHaveBeenCalled();
        });
    });

    describe("GIVEN the inventory lookup fails", () => {
        test("EXPECT an error reply and no throw", async () => {
            (CardImageHelper.GetCardImage as jest.Mock).mockReturnValue({ files: [], imageFileName: "" });
            (Inventory.FetchOneByCardNumberAndUserId as jest.Mock).mockRejectedValue(new Error("DB down"));

            await expect(new Id().execute(interaction as unknown as ChatInputCommandInteraction)).resolves.toBeUndefined();

            expect(interaction.editReply).toHaveBeenCalledWith("Unable to show this card. Please try again, and report this if it keeps happening. Code: UNKNOWN.");
        });
    });

    describe("GIVEN the card does not exist", () => {
        test("EXPECT not found reply", async () => {
            interaction.options.get = jest.fn().mockReturnValue({ value: "9999" });

            await new Id().execute(interaction as unknown as ChatInputCommandInteraction);

            expect(interaction.reply).toHaveBeenCalledWith("Card not found.");
            expect(interaction.deferReply).not.toHaveBeenCalled();
        });
    });
});
