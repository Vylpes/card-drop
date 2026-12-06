import { AttachmentBuilder } from "discord.js";
import { existsSync, readFileSync } from "fs";
import path from "path";
import AppLogger from "../client/appLogger";

export interface CardImage {
    files: AttachmentBuilder[],
    imageFileName: string,
}

export default class CardImageHelper {
    /**
     * Loads a card's image ready to attach to a message.
     *
     * Remote (http/https) card paths need no attachment, so an empty file list is returned.
     * Local paths are read from `DATA_DIR/cards`. If the file is missing or unreadable,
     * the path is logged and `undefined` is returned so the caller can reply with an error
     * instead of throwing.
     */
    public static GetCardImage(cardPath: string): CardImage | undefined {
        if (cardPath.startsWith("http://") || cardPath.startsWith("https://")) {
            return { files: [], imageFileName: "" };
        }

        const fullPath = path.join(process.env.DATA_DIR!, "cards", cardPath);

        if (!existsSync(fullPath)) {
            AppLogger.LogError("CardImageHelper", `Card image not found: ${fullPath}`);
            return undefined;
        }

        try {
            const image = readFileSync(fullPath);
            const imageFileName = cardPath.split("/").pop()!;

            return {
                files: [ new AttachmentBuilder(image, { name: imageFileName }) ],
                imageFileName,
            };
        } catch (e) {
            AppLogger.LogError("CardImageHelper", `Unable to read card image: ${fullPath}`);
            AppLogger.CatchError("CardImageHelper", e);
            return undefined;
        }
    }
}
