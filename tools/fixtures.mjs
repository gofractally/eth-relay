// Encode public relay snapshots with the SDK and the plugin's own schema.
// The tests decode them through the page's independent, generated query.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";

const sdk = process.env.PSIDE_SDK;
if (!sdk) throw Error("Set PSIDE_SDK to the PsiDE SDK directory.");
const { compileQuery, loadSchema } = await import(pathToFileURL(resolve(sdk, "sdk/pql/pql.js")));
const root = fileURLToPath(new URL("../", import.meta.url));
const schema = loadSchema(await readFile(resolve(root, "rust/ethrelay-client-api/schema.bin")));
const text = await readFile(resolve(root, "ui/src/queries/status.graphql"), "utf8");
const query = compileQuery(schema, text);
const codec = schema.pssz.type(query.responseType);
const check = process.argv.includes("--check");
const directory = resolve(root, "tests/fixtures");
if (!check) await mkdir(directory, { recursive: true });
async function fixture(key, data) {
    const packed = codec.jsonToPssz(JSON.stringify(data));
    // Successful PQL reply with a length-delimited record and no field errors.
    const frame = new Uint8Array(5 + packed.length);
    new DataView(frame.buffer).setUint32(1, packed.length, true);
    frame.set(packed, 5);
    const name = resolve(directory, key + ".bin");
    if (check) {
        if (!(await readFile(name)).equals(frame)) throw Error("Stale fixture " + key);
    } else await writeFile(name, frame);
}

const relay = {
    ready: true, paused: false, reason: "",
    network: "f1".repeat(32), slot: "990112", root: "77".repeat(32), time: "1700000000",
    period: "123", kept: 2, capacity: 32, staleAt: "1700000600", expiresAt: "1700001200",
};
const headers = [
    { number: "9007199254740993", hash: "a1".repeat(32) },
    { number: "9007199254740992", hash: "b2".repeat(32) },
];
await fixture("live", { relay, headers });
await fixture("paused", { relay: { ...relay, paused: true, reason: "Reorganization <b>under review</b>" }, headers });
await fixture("empty", { relay, headers: [] });
await fixture("setup", { relay: { ...relay, ready: false }, headers: [] });
