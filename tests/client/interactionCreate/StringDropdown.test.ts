import { StringSelectMenuInteraction } from "discord.js";
import StringDropdown from "../../../src/client/interactionCreate/StringDropdown";
import { CoreClient } from "../../../src/client/client";
import ReplyWithError from "../../../src/client/interactionCreate/helpers/ReplyWithError";
import ErrorMessages from "../../../src/constants/ErrorMessages";
import AppLogger from "../../../src/client/appLogger";

jest.mock("../../../src/client/appLogger");
jest.mock("../../../src/client/interactionCreate/helpers/ReplyWithError");

const interaction = {
    customId: "test arg",
    reply: jest.fn()
} as unknown as StringSelectMenuInteraction;

beforeEach(() => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
});

describe("onStringDropdownSelected", () => {
    test("GIVEN the event succeeds, EXPECT it to be awaited and no error reply", async () => {
        const execute = jest.fn().mockResolvedValue(undefined);
        jest.spyOn(CoreClient, "stringDropdowns", "get").mockReturnValue([ { DropdownId: "test", Event: { execute } } ] as unknown as typeof CoreClient.stringDropdowns);

        await StringDropdown.onStringDropdownSelected(interaction);

        expect(execute).toHaveBeenCalledWith(interaction);
        expect(ReplyWithError).not.toHaveBeenCalled();
    });

    test("GIVEN the event rejects asynchronously, EXPECT error caught, logged and replied", async () => {
        const error = new Error("ENOENT");
        const execute = jest.fn().mockRejectedValue(error);
        jest.spyOn(CoreClient, "stringDropdowns", "get").mockReturnValue([ { DropdownId: "test", Event: { execute } } ] as unknown as typeof CoreClient.stringDropdowns);

        await expect(StringDropdown.onStringDropdownSelected(interaction)).resolves.toBeUndefined();

        expect(AppLogger.CatchError).toHaveBeenCalledWith("StringDropdown", error);
        expect(ReplyWithError).toHaveBeenCalledWith(interaction, "StringDropdown", ErrorMessages.GenericEventError);
    });

    test("GIVEN the event is not found, EXPECT not found reply", async () => {
        jest.spyOn(CoreClient, "stringDropdowns", "get").mockReturnValue([]);

        await StringDropdown.onStringDropdownSelected(interaction);

        expect(interaction.reply).toHaveBeenCalledWith("Event not found");
    });
});
