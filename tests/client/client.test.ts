import { CoreClient } from "../../src/client/client";

describe("RegisterChannelUpdateEvent", () => {
    test("GIVEN another event handler is already registered, EXPECT handler is added to ChannelUpdate only", () => {
        const createHandler = jest.fn();
        const updateHandler = jest.fn();

        CoreClient.RegisterChannelCreateEvent(createHandler);
        CoreClient.RegisterChannelUpdateEvent(updateHandler);

        const executors = CoreClient.eventExecutors;

        expect(executors.ChannelUpdate).toContain(updateHandler);
        expect(executors.ChannelCreate).not.toContain(updateHandler);
        expect(executors.ChannelCreate).toContain(createHandler);
        expect(executors.ChannelUpdate).not.toContain(createHandler);
    });
});
