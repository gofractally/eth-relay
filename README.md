# Ethereum relay

Follow Ethereum finality, check checkpoint freshness and inspect recent execution headers.

Use isolated development networks, test data and disposable keys. Browser tests do not require access to a funded account.

## Work in PsiDE

1. In **Open from GitHub**, choose **gofractally/eth-relay** on `main` or open this directory. Use the SDK version in [pside.lock](pside.lock).
2. Choose **Tests** → **Run all** or run `psidk test .` from this checkout. Both runners use [tests/suite.json](tests/suite.json) and local fixtures. Use `psidk test . --list` for exact names to pass to `--suite` or `--case`.
3. Review the pinned service interfaces in **Dependencies**. Build the web view and the Rust targets in [app.toml](app.toml) together. A successful build includes the service schemas, documentation, source snapshot and module digests.
4. Use a disposable development chain for integration tests. Review @ethrelay and all its companion accounts in [network.json](network.json) before approving installation.

## Reproduce the build

Install the [PsiSDK](https://github.com/gofractally/psisdk) matching [pside.lock](pside.lock) and put `psidk` on your PATH. Choose a fresh output directory outside the checkout.

```sh
psidk deps check .
psidk build . --profile release --out ../eth-relay-build
psidk verify ../eth-relay-build
```

## Source and maintenance

* [API and service documentation](docs/API.md)
* [Browser development](tools/README.md)
* [Rust service and client sources](rust)
* [App Store listing](appstore/listing.md)

Make changes and run the tests in this repository. A platform release selects a reviewed commit and package digest independently of the latest development branch.

## Check the target network

Before deployment, point `NETWORK_SCHEMAS` at the service schemas from the target chain's packages. Run both checks from this checkout. Install only the main build.

```sh
psidk deps check . --source "$NETWORK_SCHEMAS"
psidk deps check providers --source "$NETWORK_SCHEMAS"
```

The [provider lock](providers/dependencies.lock) pins Transact on Psinet. The relay reads only the block time from `currentBlock` and the claims from `getTransaction`. Each claim identifies its verifier by the full 32-byte hash of the stored code. The service requires the current hash of the authorized validator at `ethrelay+255` and a matching fact commitment in the same claim. The SDK preview still describes the older claims by account. HTTP, IPFS and SetCode support deployment and serving the page.

## Psinet preview limits

This build supports read-only status on Playground. Keep the validator's `isVerify` flag off. The pinned SDK units build ignores the 65,536-byte stack requested in [the validator manifest](rust/ethrelay-validate/Cargo.toml). Its Wasm declares 18 initial memory pages. Psinet allows eight for proofs. The status page works without a validator and shows an unconfigured relay until initialization.

Before enabling evidence, rebuild with a toolchain that honors the stack setting and verify admission and proof execution within the network's limits on an isolated chain. Exercise bootstrap, committee updates and invalid evidence. Only then should the network authorize the validator and the operator initialize the relay with an independently verified recent checkpoint. The UI tests use fixtures and do not perform these steps.
