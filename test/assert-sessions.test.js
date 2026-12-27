"use strict";

const mockWebSocketClient = {
    connect: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
    emit: jest.fn(),
    send: jest.fn((data, callback) => callback?.()),
    close: jest.fn(),
    removeAllListeners: jest.fn(),
    isOpen: true
};

jest.mock("../lib/Socket/Client", () => ({
    WebSocketClient: jest.fn().mockImplementation(() => mockWebSocketClient)
}));

const { makeMessagesSocket } = require("../lib/Socket/messages-send");
const { DEFAULT_CONNECTION_CONFIG } = require("../lib/Defaults");

const PN = "5511999999999@s.whatsapp.net";
const LID = "100000000000000@lid";

describe("assertSessions", () => {
    let sock;
    let sessions;
    let keys;

    beforeEach(() => {
        sessions = {};
        const stored = {
            session: sessions,
            "lid-mapping": { "5511999999999": "100000000000000" }
        };
        keys = {
            get: jest.fn(async (type, ids) => {
                const found = ids.map(String).filter((id) => stored[type]?.[id]);
                return Object.fromEntries(found.map((id) => [id, stored[type][id]]));
            }),
            set: jest.fn(async () => {}),
            transaction: jest.fn(async (cb) => cb())
        };
        sock = makeMessagesSocket({
            ...DEFAULT_CONNECTION_CONFIG,
            defaultQueryTimeoutMs: 50,
            userDevicesCache: new Map(),
            placeholderResendCache: new Map(),
            auth: {
                creds: { me: { id: "5511888888888:1@s.whatsapp.net", lid: "200000000000000:1@lid" } },
                keys
            }
        });
    });

    afterEach(() => {
        sock.end(undefined);
        jest.clearAllMocks();
    });

    // Nobody answers the pre-key query, so asking for a new session ends in a timeout
    test("reuses the session stored under the LID for a PN recipient", async () => {
        sessions["100000000000000_1.0"] = {};

        await expect(sock.assertSessions([PN], false)).resolves.toBe(false);
        await expect(sock.assertSessions([LID], false)).resolves.toBe(false);
    });

    test("looks up every device of a recipient at once", async () => {
        sessions["100000000000000_1.0"] = {};
        sessions["100000000000000_1.3"] = {};

        await expect(sock.assertSessions([PN, PN.replace("@", ":3@")], false)).resolves.toBe(false);

        const lookups = keys.get.mock.calls.filter(([type]) => type === "session");
        expect(lookups.map(([, ids]) => ids.length)).not.toContain(1);
    });

    test("fetches a session when neither the PN nor the LID has one", async () => {
        await expect(sock.assertSessions([PN], false)).rejects.toThrow("Timed Out");
    });
});
