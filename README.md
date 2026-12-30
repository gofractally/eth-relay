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

## Evidence format and activation

The client packs a proof with `ethrelay_core::Witness::proof()`. The wire
type is [wire::Proof](rust/ethrelay-core/src/wire.rs). It stores binary
hashes, branches, keys, signatures and RLP. The host passes the proof as
bytes. After generated dispatch unpacks the action, the validator uses a
strict checked PSSZ view over those bytes, including trie nodes. It still
computes hashes, maintains a BLS accumulator and materializes the verified
fact. Neither the service nor the validator parses JSON.

`init` receives a typed network and bootstrap fact. `update` and `backfill`
receive typed facts. A network identifier is the 32-byte SHA-256 over `psibase.ethereum.network.v2`, one zero byte and the PSSZ
of `Network`. A claim is the 32-byte SHA-256 over
`psibase.ethereum.evidence.v3`, one zero byte and the PSSZ of `Fact`.
The action, producer, plugin and validator must be upgraded together.
Previous claims and row layouts are incompatible. Initialize a fresh relay.
The service stores hashes and fork versions as bytes. The client
formats them for display. Each retained header can be read by its height
without a second table lookup. The validator walks borrowed RLP fields
and folds Merkle branches with bounded scratch space.

The preview remains read-only. A producer must authorize the new validator
and select a trusted checkpoint before using evidence. Deployment alone
does neither. The 32-page node gate tests service and claim admission,
then executes fixture proofs in an isolated database. It does not test a
running relay, checkpoint selection, billing or external feeds.

## Check proof vectors

```sh
tools/check-proofs.sh "$PSIBASE/external/psio/rust/psio" "$PSIBASE_HISTORY" ../proof-vectors
```

Use the target Psibase checkout for `PSIBASE` and a Git checkout containing
`c936aa06214371d873a6a133a0cbee28bc21397d` for `PSIBASE_HISTORY`. They
can be the same folder. The test runner reads the original Ethereum test
vectors by Git object identity, runs native Rust checks including mainnet
and Sepolia, and compares 20 independently supplied facts with the new
commitments pinned in [claims-v3.txt](tools/claims-v3.txt). The optional
last argument names a **new** directory for the binary proof and claim
pairs. Cargo needs the crates in [proofs.lock](tools/proofs.lock) cached.
Browser tests are separate and cover the public status page.
