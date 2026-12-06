import { ChatInputCommandInteraction } from "discord.js";
import ReplyWithError from "../../../../src/client/interactionCreate/helpers/ReplyWithError";
import AppLogger from "../../../../src/client/appLogger";

jest.mock("../../../../src/client/appLogger");

function makeInteraction(state: { replied?: boolean, deferred?: boolean, isCommand?: boolean }) {
    return {
        replied: state.replied ?? false,
        deferred: state.deferred ?? false,
        isChatInputCommand: jest.fn().mockReturnValue(state.isCommand ?? true),
        reply: jest.fn(),
        editReply: jest.fn(),
        followUp: jest.fn()
    };
}

beforeEach(() => {
    jest.resetAllMocks();
});

describe("ReplyWithError", () => {
    test("GIVEN interaction not acknowledged, EXPECT reply", async () => {
        const interaction = makeInteraction({});

        await ReplyWithError(interaction as unknown as ChatInputCommandInteraction, "Label", "Error");

        expect(interaction.reply).toHaveBeenCalledWith("Error");
        expect(interaction.editReply).not.toHaveBeenCalled();
        expect(interaction.followUp).not.toHaveBeenCalled();
    });

    test("GIVEN interaction already replied, EXPECT followUp", async () => {
        const interaction = makeInteraction({ replied: true, deferred: true });

        await ReplyWithError(interaction as unknown as ChatInputCommandInteraction, "Label", "Error");

        expect(interaction.followUp).toHaveBeenCalledWith("Error");
        expect(interaction.reply).not.toHaveBeenCalled();
        expect(interaction.editReply).not.toHaveBeenCalled();
    });

    test("GIVEN slash command deferred, EXPECT editReply", async () => {
        const interaction = makeInteraction({ deferred: true, isCommand: true });

        await ReplyWithError(interaction as unknown as ChatInputCommandInteraction, "Label", "Error");

        expect(interaction.editReply).toHaveBeenCalledWith("Error");
        expect(interaction.reply).not.toHaveBeenCalled();
        expect(interaction.followUp).not.toHaveBeenCalled();
    });

    test("GIVEN component deferred, EXPECT followUp", async () => {
        const interaction = makeInteraction({ deferred: true, isCommand: false });

        await ReplyWithError(interaction as unknown as ChatInputCommandInteraction, "Label", "Error");

        expect(interaction.followUp).toHaveBeenCalledWith("Error");
        expect(interaction.editReply).not.toHaveBeenCalled();
    });

    test("GIVEN sending the error fails, EXPECT it to be logged and not thrown", async () => {
        const interaction = makeInteraction({});
        const error = new Error("Unknown interaction");
        interaction.reply.mockRejectedValue(error);

        await expect(ReplyWithError(interaction as unknown as ChatInputCommandInteraction, "Label", "Error")).resolves.toBeUndefined();

        expect(AppLogger.CatchError).toHaveBeenCalledWith("Label", error);
    });
});
