import { Client, REST, Routes, SlashCommandBuilder } from "discord.js";
import EventExecutors from "../contracts/EventExecutors";
import { CoreClient } from "./client";

export class Util {
    public loadSlashCommands(client: Client) {
        const registeredCommands = CoreClient.commandItems;

        const globalCommands = registeredCommands.filter(x => !x.ServerId);
        const guildCommands = registeredCommands.filter(x => x.ServerId);

        const globalCommandData: Omit<SlashCommandBuilder, "addSubcommand" | "addSubcommandGroup">[] = [];

        for (const command of globalCommands) {
            if (!command.Command.CommandBuilder) continue;

            if ((command.Environment & CoreClient.Environment) == CoreClient.Environment) {
                globalCommandData.push(command.Command.CommandBuilder);
            }
        }

        const guildIds: string[] = [];

        for (const command of guildCommands) {
            if (!guildIds.find(x => x == command.ServerId)) {
                guildIds.push(command.ServerId!);
            }
        }

        const rest = new REST({ version: "10" }).setToken(process.env.BOT_TOKEN!);

        rest.put(
            Routes.applicationCommands(process.env.BOT_CLIENTID!),
            {
                body: globalCommandData
            }
        );

        for (const guild of guildIds) {
            const guildCommandData: Omit<SlashCommandBuilder, "addSubcommand" | "addSubcommandGroup">[] = [];

            for (const command of guildCommands.filter(x => x.ServerId == guild)) {
                if (!command.Command.CommandBuilder) continue;

                if ((command.Environment & CoreClient.Environment) == CoreClient.Environment) {
                    guildCommandData.push(command.Command.CommandBuilder);
                }
            }

            if (!client.guilds.cache.has(guild)) continue;

            rest.put(
                Routes.applicationGuildCommands(process.env.BOT_CLIENTID!, guild),
                {
                    body: guildCommandData
                }
            );
        }
    }

    // Load the events. Only attach a listener when at least one handler is registered for it.
    loadEvents(client: Client, events: EventExecutors) {
        if (events.ChannelCreate.length > 0) client.on("channelCreate", (channel) => events.ChannelCreate.forEach((fn) => fn(channel)));
        if (events.ChannelDelete.length > 0) client.on("channelDelete", (channel) => events.ChannelDelete.forEach((fn) => fn(channel)));
        if (events.ChannelUpdate.length > 0) client.on("channelUpdate", (channel) => events.ChannelUpdate.forEach((fn) => fn(channel)));
        if (events.GuildBanAdd.length > 0) client.on("guildBanAdd", (ban) => events.GuildBanAdd.forEach((fn) => fn(ban)));
        if (events.GuildBanRemove.length > 0) client.on("guildBanRemove", (ban) => events.GuildBanRemove.forEach((fn) => fn(ban)));
        if (events.GuildCreate.length > 0) client.on("guildCreate", (guild) => events.GuildCreate.forEach((fn) => fn(guild)));
        if (events.GuildMemberAdd.length > 0) client.on("guildMemberAdd", (member) => events.GuildMemberAdd.forEach((fn) => fn(member)));
        if (events.GuildMemberRemove.length > 0) client.on("guildMemberRemove", (member) => events.GuildMemberRemove.forEach((fn) => fn(member)));
        if (events.GuildMemebrUpdate.length > 0) client.on("guildMemberUpdate", (oldMember, newMember) => events.GuildMemebrUpdate.forEach((fn) => fn(oldMember, newMember)));
        if (events.MessageCreate.length > 0) client.on("messageCreate", (message) => events.MessageCreate.forEach((fn) => fn(message)));
        if (events.MessageDelete.length > 0) client.on("messageDelete", (message) => events.MessageDelete.forEach((fn) => fn(message)));
        if (events.MessageUpdate.length > 0) client.on("messageUpdate", (oldMessage, newMessage) => events.MessageUpdate.forEach((fn) => fn(oldMessage, newMessage)));
    }
}
