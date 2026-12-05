import { existsSync, readFileSync } from "fs";
import path from "path";
import CardImageHelper from "../../src/helpers/CardImageHelper";
import AppLogger from "../../src/client/appLogger";

jest.mock("fs");
jest.mock("../../src/client/appLogger");

beforeEach(() => {
    jest.resetAllMocks();
    process.env.DATA_DIR = "/data";
});

describe("GetCardImage", () => {
    describe("GIVEN the card path is a url", () => {
        test.each([ "http://example.com/card.png", "https://example.com/card.png" ])("EXPECT no files and no filesystem read (%s)", (cardPath) => {
            const result = CardImageHelper.GetCardImage(cardPath);

            expect(result).toStrictEqual({ files: [], imageFileName: "" });
            expect(existsSync).not.toHaveBeenCalled();
            expect(readFileSync).not.toHaveBeenCalled();
        });
    });

    describe("GIVEN the image exists on disk", () => {
        test("EXPECT the image to be returned as an attachment", () => {
            (existsSync as jest.Mock).mockReturnValue(true);
            (readFileSync as jest.Mock).mockReturnValue(Buffer.from("image"));

            const result = CardImageHelper.GetCardImage("SERIES/BRONZE/1001.png");

            expect(readFileSync).toHaveBeenCalledWith(path.join("/data", "cards", "SERIES/BRONZE/1001.png"));
            expect(result).toBeDefined();
            expect(result!.imageFileName).toBe("1001.png");
            expect(result!.files).toHaveLength(1);
            expect(result!.files[0].name).toBe("1001.png");
        });
    });

    describe("GIVEN the image is missing", () => {
        test("EXPECT undefined to be returned and the missing path logged", () => {
            (existsSync as jest.Mock).mockReturnValue(false);

            const result = CardImageHelper.GetCardImage("SERIES/BRONZE/1001.png");

            expect(result).toBeUndefined();
            expect(readFileSync).not.toHaveBeenCalled();
            expect(AppLogger.LogError).toHaveBeenCalledWith("CardImageHelper", `Card image not found: ${path.join("/data", "cards", "SERIES/BRONZE/1001.png")}`);
        });
    });

    describe("GIVEN the image cannot be read", () => {
        test("EXPECT undefined to be returned and the error logged", () => {
            const error = new Error("EACCES");

            (existsSync as jest.Mock).mockReturnValue(true);
            (readFileSync as jest.Mock).mockImplementation(() => { throw error; });

            const result = CardImageHelper.GetCardImage("SERIES/BRONZE/1001.png");

            expect(result).toBeUndefined();
            expect(AppLogger.LogError).toHaveBeenCalledWith("CardImageHelper", `Unable to read card image: ${path.join("/data", "cards", "SERIES/BRONZE/1001.png")}`);
            expect(AppLogger.CatchError).toHaveBeenCalledWith("CardImageHelper", error);
        });
    });
});
