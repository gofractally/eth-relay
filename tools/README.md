# Ethereum relay browser checks

Open Tests in PsiDE to discover and run the cases in `tests/web.ts`. 11 checks exercise the public status view, normal and paused snapshots, setup, malformed replies, refusals, connection replacement and session changes. They use the real query reader and browser DOM with a local host substitute. The binary snapshots are synthetic test data encoded against the plugin schema. No node or account is needed.

The UI and its tests check against PsiDE’s strict TypeScript environment. The plugin’s binary schema and SDL under `rust/ethrelay-client-api` are the source of the prepared queries committed in `ui/src/generated`. After changing a schema or query, regenerate them with `node tools/queries.mjs`. Regenerate test replies with `node tools/fixtures.mjs`. 
Set `PSIDE_SDK` to the matching SDK directory. From the repository root, verify the checked-in files and typecheck the project.

```sh
node tools/queries.mjs --check
node tools/fixtures.mjs --check
node tools/check.mjs
```
