import { EventEmitter } from "events";
import { Client } from "discord.js";
import { Util } from "../../src/client/util";
import { CoreClient } from "../../src/client/client";
import EventExecutors from "../../src/contracts/EventExecutors";

function emptyExecutors(): EventExecutors {
    return {
        ChannelCreate: [],
        ChannelDelete: [],
        ChannelUpdate: [],
        GuildBanAdd: [],
        GuildBanRemove: [],
        GuildCreate: [],
        GuildMemberAdd: [],
        GuildMemberRemove: [],
        GuildMemberUpdate: [],
        MessageCreate: [],
        MessageDelete: [],
        MessageUpdate: []
    };
}

const eventNames = [
    "channelCreate",
    "channelDelete",
    "channelUpdate",
    "guildBanAdd",
    "guildBanRemove",
    "guildCreate",
    "guildMemberAdd",
    "guildMemberRemove",
    "guildMemberUpdate",
    "messageCreate",
    "messageDelete",
    "messageUpdate"
];

describe("loadEvents", () => {
    test("GIVEN no handlers are registered, EXPECT no listeners attached and events do not throw", () => {
        const client = new EventEmitter();

        new Util().loadEvents(client as unknown as Client, emptyExecutors());

        for (const name of eventNames) {
            expect(client.listenerCount(name)).toBe(0);
            expect(() => client.emit(name, {}, {})).not.toThrow();
        }
    });

    test("GIVEN the client's default executors, EXPECT events do not throw", () => {
        const client = new EventEmitter();

        new Util().loadEvents(client as unknown as Client, CoreClient.eventExecutors);

        for (const name of eventNames) {
            expect(() => client.emit(name, {}, {})).not.toThrow();
        }
    });

    test("GIVEN handlers are registered, EXPECT only their events get a listener that runs them", () => {
        const client = new EventEmitter();
        const executors = emptyExecutors();
        const channelUpdate = jest.fn();
        const guildMemberUpdate = jest.fn();
        executors.ChannelUpdate.push(channelUpdate);
        executors.GuildMemberUpdate.push(guildMemberUpdate);

        new Util().loadEvents(client as unknown as Client, executors);

        expect(client.listenerCount("channelUpdate")).toBe(1);
        expect(client.listenerCount("guildMemberUpdate")).toBe(1);
        expect(client.listenerCount("channelCreate")).toBe(0);

        const channel = { id: "channel" };
        const oldMember = { id: "old" };
        const newMember = { id: "new" };
        client.emit("channelUpdate", channel);
        client.emit("guildMemberUpdate", oldMember, newMember);

        expect(channelUpdate).toHaveBeenCalledWith(channel);
        expect(guildMemberUpdate).toHaveBeenCalledWith(oldMember, newMember);
    });
});

describe("Register*Event", () => {
    test("EXPECT eventExecutors to be initialised before anything is registered", () => {
        const executors = CoreClient.eventExecutors;

        expect(executors).toBeDefined();
        for (const key of Object.keys(emptyExecutors()) as (keyof EventExecutors)[]) {
            expect(Array.isArray(executors[key])).toBe(true);
        }
    });

    test.each([
        [ "RegisterChannelCreateEvent", "ChannelCreate" ],
        [ "RegisterChannelDeleteEvent", "ChannelDelete" ],
        [ "RegisterChannelUpdateEvent", "ChannelUpdate" ],
        [ "RegisterGuildBanAddEvent", "GuildBanAdd" ],
        [ "RegisterGuildBanRemoveEvent", "GuildBanRemove" ],
        [ "RegisterGuildCreateEvent", "GuildCreate" ],
        [ "RegisterGuildMemberAddEvent", "GuildMemberAdd" ],
        [ "RegisterGuildMemberRemoveEvent", "GuildMemberRemove" ],
        [ "RegisterGuildMemberUpdateEvent", "GuildMemberUpdate" ],
        [ "RegisterMessageCreateEvent", "MessageCreate" ],
        [ "RegisterMessageDeleteEvent", "MessageDelete" ],
        [ "RegisterMessageUpdateEvent", "MessageUpdate" ]
    ] as const)("GIVEN %s is called twice, EXPECT both handlers added to %s only", (method, key) => {
        const first = jest.fn();
        const second = jest.fn();
        const otherCounts = Object.fromEntries(
            Object.entries(CoreClient.eventExecutors).filter(([ k ]) => k !== key).map(([ k, v ]) => [ k, v.length ]));

        (CoreClient[method] as (fn: jest.Mock) => void)(first);
        (CoreClient[method] as (fn: jest.Mock) => void)(second);

        const executors = CoreClient.eventExecutors as unknown as Record<string, unknown[]>;
        expect(executors[key]).toContain(first);
        expect(executors[key]).toContain(second);
        for (const [ k, count ] of Object.entries(otherCounts)) {
            expect(executors[k].length).toBe(count);
        }
    });
});
