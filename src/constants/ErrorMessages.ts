export default class ErrorMessages {
    public static readonly BotSyncing = "Bot is currently syncing, please wait until its done.";
    public static readonly SafeMode = "Safe Mode has been activated, please resync to continue.";
    public static readonly UnableToFetchCard = "Unable to fetch card, please try again.";
    public static readonly UnableToFetchUser = "Unable to fetch user, please try again.";
    public static readonly CardImageUnavailable = "This card's image is unavailable. Please report this if it keeps happening.";
    public static readonly GenericCommandError = "An error occurred while executing the command.";
    public static readonly GenericEventError = "An error occurred while executing the event.";

    public static readonly NotEnoughCurrency = (need: number, have: number) => `Not enough currency! You need ${need} currency, you have ${have}!`;
}