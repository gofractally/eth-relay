# Ethereum relay

Follow Ethereum finality, check checkpoint freshness and inspect recent execution headers.

Use isolated development networks, test data and disposable keys. Browser tests do not require access to a funded account.

## Work in PsiDE

1. In **Open from GitHub**, choose **gofractally/eth-relay** on `main` or open this directory. Use the SDK version in [pside.lock](pside.lock).
2. In **Tests**, run all cases, filter by suite, or rerun a single case. Tests are discovered from [tests/pside.json](tests/pside.json) in this checkout. They run in a browser with local fixtures.
3. Review the pinned service interfaces in **Dependencies**. Build the web view and the Rust targets in [pside.json](pside.json) together. A successful build includes the service schemas, documentation, source snapshot and module digests.
4. Use a disposable development chain for integration tests. Review @ethrelay and all its companion accounts in [network.json](network.json) before approving installation.

## Reproduce the build

Set `PSIDE_SDK` to the directory containing the matching kit’s `pside.mjs`. Choose a fresh output directory outside the checkout.

```sh
node "$PSIDE_SDK/pside.mjs" deps check .
node "$PSIDE_SDK/pside.mjs" build . --out ../eth-relay-build
node "$PSIDE_SDK/pside.mjs" verify ../eth-relay-build
```

## Source and maintenance

* [API and service documentation](docs/API.md)
* [Browser development](tools/README.md)
* [Rust service and client sources](rust)
* [App Store listing](appstore/listing.md)

Make changes and run the tests in this repository. A platform release selects a reviewed commit and package digest independently of the latest development branch.

## Psibase workspace

The platform mounts this repository at `apps/eth-relay/app`. The original
`apps/eth-relay` workspace paths point here. Services and plugin sources are
shared under `rust/`. Where the SDK needs prepared modules, the native
compiler uses the corresponding `rust/upstream/` inputs. Keep these
variants synchronized when changing their interfaces.

`platform/` holds the additional native tests, deployment metadata and
[workspace guide](platform/README.md). From a configured Psibase checkout
run `cd apps/eth-relay && ./build.sh test` for the native suite. Run
`tests/walk.sh` only against a disposable development network. The PsiDE
browser suite is independent of those integration prerequisites.
