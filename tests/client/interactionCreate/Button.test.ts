import { ButtonInteraction } from "discord.js";
import Button from "../../../src/client/interactionCreate/Button";
import { CoreClient } from "../../../src/client/client";
import ReplyWithError from "../../../src/client/interactionCreate/helpers/ReplyWithError";
import ErrorMessages from "../../../src/constants/ErrorMessages";
import AppLogger from "../../../src/client/appLogger";

jest.mock("../../../src/client/appLogger");
jest.mock("../../../src/client/interactionCreate/helpers/ReplyWithError");

const interaction = {
    customId: "test arg",
    reply: jest.fn()
} as unknown as ButtonInteraction;

beforeEach(() => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
});

describe("onButtonClicked", () => {
    test("GIVEN the event succeeds, EXPECT it to be awaited and no error reply", async () => {
        const execute = jest.fn().mockResolvedValue(undefined);
        jest.spyOn(CoreClient, "buttonEvents", "get").mockReturnValue([ { ButtonId: "test", Event: { execute } } ] as unknown as typeof CoreClient.buttonEvents);

        await Button.onButtonClicked(interaction);

        expect(execute).toHaveBeenCalledWith(interaction);
        expect(ReplyWithError).not.toHaveBeenCalled();
    });

    test("GIVEN the event rejects asynchronously, EXPECT error caught, logged and replied", async () => {
        const error = new Error("ENOENT");
        const execute = jest.fn().mockRejectedValue(error);
        jest.spyOn(CoreClient, "buttonEvents", "get").mockReturnValue([ { ButtonId: "test", Event: { execute } } ] as unknown as typeof CoreClient.buttonEvents);

        await expect(Button.onButtonClicked(interaction)).resolves.toBeUndefined();

        expect(AppLogger.CatchError).toHaveBeenCalledWith("Button", error);
        expect(ReplyWithError).toHaveBeenCalledWith(interaction, "Button", ErrorMessages.GenericEventError);
    });

    test("GIVEN the event is not found, EXPECT not found reply", async () => {
        jest.spyOn(CoreClient, "buttonEvents", "get").mockReturnValue([]);

        await Button.onButtonClicked(interaction);

        expect(interaction.reply).toHaveBeenCalledWith("Event not found");
    });
});
