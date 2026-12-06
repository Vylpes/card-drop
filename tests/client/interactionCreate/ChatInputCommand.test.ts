import { ChatInputCommandInteraction } from "discord.js";
import ChatInputCommand from "../../../src/client/interactionCreate/ChatInputCommand";
import { CoreClient } from "../../../src/client/client";
import ReplyWithError from "../../../src/client/interactionCreate/helpers/ReplyWithError";
import ErrorMessages from "../../../src/constants/ErrorMessages";
import AppLogger from "../../../src/client/appLogger";
import ICommandItem from "../../../src/contracts/ICommandItem";

jest.mock("../../../src/client/appLogger");
jest.mock("../../../src/client/interactionCreate/helpers/ReplyWithError");

const interaction = {
    commandName: "test",
    guildId: "guildId",
    reply: jest.fn()
} as unknown as ChatInputCommandInteraction;

beforeEach(() => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
});

describe("onChatInput", () => {
    test("GIVEN the command succeeds, EXPECT it to be awaited and no error reply", async () => {
        const execute = jest.fn().mockResolvedValue(undefined);
        jest.spyOn(CoreClient, "commandItems", "get").mockReturnValue([ { Name: "test", Command: { execute } } as unknown as ICommandItem ]);

        await ChatInputCommand.onChatInput(interaction);

        expect(execute).toHaveBeenCalledWith(interaction);
        expect(ReplyWithError).not.toHaveBeenCalled();
    });

    test("GIVEN the command rejects asynchronously, EXPECT error caught, logged and replied", async () => {
        const error = new Error("ENOENT");
        const execute = jest.fn().mockRejectedValue(error);
        jest.spyOn(CoreClient, "commandItems", "get").mockReturnValue([ { Name: "test", Command: { execute } } as unknown as ICommandItem ]);

        await expect(ChatInputCommand.onChatInput(interaction)).resolves.toBeUndefined();

        expect(AppLogger.CatchError).toHaveBeenCalledWith("ChatInputCommand", error);
        expect(ReplyWithError).toHaveBeenCalledWith(interaction, "ChatInputCommand", ErrorMessages.GenericCommandError);
    });

    test("GIVEN the command is not found, EXPECT not found reply", async () => {
        jest.spyOn(CoreClient, "commandItems", "get").mockReturnValue([]);

        await ChatInputCommand.onChatInput(interaction);

        expect(interaction.reply).toHaveBeenCalledWith("Command not found");
    });
});
