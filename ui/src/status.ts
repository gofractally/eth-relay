import { number } from "./format";
import { statusQuery, type StatusData } from "./generated/status.pql";
import { name, overview } from "./network";

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, css?: string) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (css) node.className = css;
    return node;
}
export type Relay = NonNullable<StatusData["relay"]>;
export type Header = NonNullable<StatusData["headers"]>[number];
export type Overview = {
    stats: [string, string, string][];
    details: [string, string][];
    heading: string;
    columns: string[];
    cells: (header: Header) => string[];
};

type Item = { block: number; followed: boolean; pending: boolean; answer: Uint8Array };
export interface Source {
    live(query: Uint8Array, receive: (item: Item) => void, end: (reason?: string) => void): () => void;
    onSession(changed: () => void): () => void;
}

function dashboard(data: StatusData) {
    const relay = data.relay;
    if (!relay?.ready) return el("p", "This relay has not been configured on this network.", "notice");
    const panel = el("section");
    if (relay.paused) {
        const reason = el("p", "Relay paused. " + (relay.reason || "New proofs are on hold."), "notice paused");
        reason.setAttribute("role", "alert");
        panel.append(reason);
    }
    const { stats, details, heading, columns, cells } = overview(relay);
    const metrics = el("dl", undefined, "metrics");
    for (const [label, value, caption] of stats) {
        const card = el("div");
        card.append(el("dt", label), el("dd", value), el("dd", caption, "caption"));
        metrics.append(card);
    }
    const info = el("dl", undefined, "details");
    for (const [label, value] of details) info.append(el("dt", label), el("dd", value));
    panel.append(metrics, info, el("h2", heading));
    const headers = data.headers;
    if (!headers?.length) {
        panel.append(el("p", "No recent headers are available.", "notice"));
        return panel;
    }
    const scroll = el("div", undefined, "scroll");
    scroll.tabIndex = 0;
    const table = el("table");
    table.setAttribute("aria-label", heading);
    const labels = table.createTHead().insertRow();
    for (const label of columns) {
        const cell = el("th", label);
        cell.scope = "col";
        labels.append(cell);
    }
    const body = table.createTBody();
    for (const header of headers) {
        const row = body.insertRow();
        for (const value of cells(header)) row.insertCell().textContent = value;
    }
    scroll.append(table);
    panel.append(scroll);
    return panel;
}

export function start(root: HTMLElement, connect: () => Source) {
    const top = el("header");
    const logo = el("span", "", "logo");
    logo.setAttribute("aria-hidden", "true");
    const title = el("div");
    title.append(el("h1", name), el("p", "Network status · Read only"));
    const refresh = el("button", "Refresh");
    top.append(logo, title, refresh);
    const state = el("p", undefined, "state");
    state.setAttribute("role", "status");
    const content = el("div");
    root.replaceChildren(top, state, content);
    let version = 0;
    let close: (() => void) | undefined;
    let session: (() => void) | undefined;
    let plugin: Source | undefined;
    function open() {
        const ticket = ++version;
        close?.();
        close = undefined;
        content.replaceChildren();
        state.className = "state";
        state.textContent = "Waiting for the relay…";
        const fail = (message?: string) => {
            if (ticket !== version) return;
            state.className = "state problem";
            state.textContent = message || "The relay stopped responding. Refresh to try again.";
            content.replaceChildren();
        };
        try {
            if (!plugin) {
                plugin = connect();
                try { session = plugin.onSession(open); }
                catch (error) { plugin = undefined; throw error; }
            }
            const stop = plugin.live(statusQuery.request({}), (item) => {
                if (ticket !== version) return;
                try {
                    const answer = statusQuery.read(item.answer);
                    if (answer.kind === "otherDefinitions") return fail("The relay schema has changed. Update the app to reconnect.");
                    if (answer.kind === "refused") return fail(answer.reason);
                    if (answer.errors.length || !answer.data) return fail(answer.errors[0]?.message);
                    const status = item.pending ? "Pending" : item.followed ? "Live" : "Snapshot";
                    state.className = "state" + (status === "Live" ? " live" : "");
                    state.textContent = status + " · Local block " + number(item.block);
                    content.replaceChildren(dashboard(answer.data));
                } catch { fail("The reply could not be read. Refresh to try again."); }
            }, fail);
            if (version !== ticket) stop();
            else close = stop;
        } catch (error) {
            fail(error instanceof Error ? error.message : "The relay plugin could not start.");
        }
    }
    refresh.onclick = open;
    open();
    return () => {
        ++version;
        refresh.onclick = null;
        session?.();
        close?.();
    };
}
