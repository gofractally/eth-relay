import { run, suite } from "./spec";
import { start, type Source } from "../ui/src/status";
import { time } from "../ui/src/format";
import { statusQuery } from "../ui/src/generated/status.pql";
import live from "./fixtures/live.bin?bytes";
import paused from "./fixtures/paused.bin?bytes";
import setup from "./fixtures/setup.bin?bytes";
import empty from "./fixtures/empty.bin?bytes";

const { describe, it, expect, afterEach } = suite("Relay status");
const root = document.createElement("main");
type Channel = Parameters<Source["live"]>;
let stop = () => {};
afterEach(() => {
    stop();
    root.replaceChildren();
});
function open() {
    const streams: Channel[] = [];
    const closed: number[] = [];
    let changed = () => {};
    let listening = false;
    stop = start(root, () => ({
        live(...args) {
            const index = streams.push(args) - 1;
            return () => { closed.push(index); };
        },
        onSession(tell) {
            changed = tell;
            listening = true;
            return () => { listening = false; };
        },
    }));
    return {
        streams, closed,
        session: () => changed(),
        listening: () => listening,
        send(answer: Uint8Array, followed = true, pending = false, index = streams.length - 1) {
            streams[index][1]({ block: 2430 + index, answer, followed, pending });
        },
    };
}
const content = () => root.textContent || "";
const rows = () => Array.from(root.querySelectorAll("tbody tr"), row =>
    Array.from(row.querySelectorAll("td"), cell => cell.textContent));
const refresh = () => root.querySelector("button")!.click();

describe("Reading public headers", () => {
    it("opens one prepared subscription and waits for data", () => {
        const channel = open();
        expect(channel.streams).toHaveLength(1);
        expect(channel.streams[0][0]).toEqual(statusQuery.request({}));
        expect(content()).toContain("Waiting for the relay");
        expect(rows()).toEqual([]);
    });
    it("uses the schema's integer precision and preserves the order of the headers", () => {
        open().send(live);
        expect(content()).toContain("Live · Local block 2,430");
        expect(rows()).toHaveLength(2);
        expect(rows()[0]).toEqual(["9,007,199,254,740,993", "a1".repeat(32)]);
        expect(rows()[1][0]).toBe("9,007,199,254,740,992");
        expect(content()).toContain("990,112");
        expect(content()).toContain("2023-11-14 22:23:20 UTC");
    });
    it("renders the stop reason as text and changes state again on recovery", () => {
        const channel = open();
        channel.send(paused);
        expect(root.querySelector("[role=alert]")?.textContent).toContain("<b>under review</b>");
        expect(root.querySelector("b")).toBeNull();
        expect(content()).toContain("Paused");
        channel.send(live);
        expect(root.querySelector("[role=alert]")).toBeNull();
    });
    it("distinguishes a missing configuration from an empty header list", () => {
        const channel = open();
        channel.send(setup);
        expect(content()).toContain("has not been configured");
        channel.send(empty);
        expect(content()).toContain("No recent headers");
        expect(rows()).toEqual([]);
    });
    it("clears old headers and status when the new network has no checkpoint", () => {
        const channel = open();
        channel.send(live);
        expect(rows()).toHaveLength(2);
        channel.session();
        channel.send(setup);
        expect(content()).toContain("has not been configured");
        expect(rows()).toHaveLength(0);
        expect(content()).not.toContain("9,007,199,254,740,993");
    });
    it("labels a one-off answer and a pending block separately", () => {
        const channel = open();
        channel.send(live, false);
        expect(content()).toContain("Snapshot");
        channel.send(live, true, true);
        expect(content()).toContain("Pending");
    });
    it("formats Unix seconds consistently in UTC", () => {
        expect(time(1700000000n)).toBe("2023-11-14 22:13:20 UTC");
        expect(time(2n ** 64n - 1n)).toBe("Unavailable");
    });
});
describe("Host lifecycle", () => {
    it("clears obsolete headers on a malformed or incompatible answer", () => {
        const channel = open();
        channel.send(live);
        channel.send(Uint8Array.of(0, 4));
        expect(rows()).toHaveLength(0);
        expect(content()).toContain("could not be read");
        channel.send(Uint8Array.of(2));
        expect(content()).toContain("schema has changed");
    });
    it("shows the refusal or stream error and retains a retry action", () => {
        const channel = open();
        channel.send(Uint8Array.of(1, ...new TextEncoder().encode("relay refused")));
        expect(content()).toContain("relay refused");
        channel.streams[0][2]("Connection ended");
        expect(content()).toContain("Connection ended");
        refresh();
        channel.send(live);
        expect(rows()).toHaveLength(2);
    });
    it("refresh cancels the old subscription and ignores late replies", () => {
        const channel = open();
        refresh();
        expect(channel.closed).toEqual([0]);
        channel.send(empty);
        channel.send(live, true, false, 0);
        expect(content()).toContain("No recent headers");
        channel.streams[0][2]("old failure");
        expect(content()).not.toContain("old failure");
    });
    it("reopens on session change and unsubscribes on disposal", () => {
        const channel = open();
        channel.session();
        expect(channel.streams).toHaveLength(2);
        expect(channel.listening()).toBe(true);
        stop();
        stop = () => {};
        expect(channel.closed).toEqual([0, 1]);
        expect(channel.listening()).toBe(false);
    });
    it("allows retry when the host could not start the plugin", () => {
        let calls = 0;
        stop = start(root, () => { calls++; throw Error("Host unavailable"); });
        expect(content()).toContain("Host unavailable");
        refresh();
        expect(calls).toBe(2);
    });
});
await run();
