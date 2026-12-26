import { number, time } from "./format";
import type { Relay, Overview } from "./status";

export const name = "Ethereum relay";
export function overview(relay: Relay): Overview {
    return {
        stats: [
            ["Finalized slot", number(relay.slot), time(relay.time)],
            ["Execution headers", number(relay.kept) + " / " + number(relay.capacity), "Retained / capacity"],
            ["Committee period", number(relay.period), "Sync committee"],
        ],
        details: [
            ["Relay state", relay.paused ? "Paused" : "Configured"],
            ["Proof cutoff", time(relay.staleAt)],
            ["Update cutoff", time(relay.expiresAt)],
            ["Finalized root", relay.root],
            ["Genesis validators root", relay.network],
        ],
        heading: "Recent execution headers",
        columns: ["Block number", "Execution block hash"],
        cells: header => [number(header.number), header.hash],
    };
}
