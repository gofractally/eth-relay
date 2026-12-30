#!/bin/sh
# Build the proof tests without the node, a wallet, a running chain or any
# Ethereum RPC access. Archive the exact historical test vectors from Git.
set -eu
if [ "$#" -lt 2 ] || [ "$#" -gt 3 ]; then
    echo 'usage: tools/check-proofs.sh PSIO_CRATE PSIBASE_GIT [NEW_OUTPUT_DIRECTORY]' >&2
    exit 2
fi
root=$(CDPATH='' cd "$(dirname "$0")/.." && pwd)
psio=$(CDPATH='' cd "$1" && pwd)
reference=$(CDPATH='' cd "$2" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/fixtures"
git -C "$reference" archive c936aa06214371d873a6a133a0cbee28bc21397d:apps/eth-relay/core/fixtures > "$tmp/fixtures.tar"
tar -xf "$tmp/fixtures.tar" -C "$tmp/fixtures"
export ETHRELAY_FIXTURES="$tmp/fixtures"
# Compile the project's actual core and offline tests. Quotes, spaces, etc.
# in checkout paths stay out of Cargo.toml.
ln -s "$root/rust/ethrelay-core/src" "$tmp/src"
ln -s "$root/tools" "$tmp/tools"
ln -s "$psio/.." "$tmp/psio-rust"
cp "$root/tools/proofs.lock" "$tmp/Cargo.lock"
cat >"$tmp/Cargo.toml" <<'TOML'
[package]
name = "check-known"
version = "0.0.0"
edition = "2021"
[lib]
name = "ethrelay_core"
path = "src/lib.rs"
[[bin]]
name = "check-known"
path = "tools/check-proofs.rs"
[[test]]
name = "proof-tests"
path = "tools/proof-tests.rs"
[dependencies]
psio = { path = "psio-rust/psio" }
blst = { version = "=0.3.17", default-features = false, features = ["portable", "no-threads"] }
sha2 = "0.10"
sha3 = "0.10"
hex = "0.4"
serde = { version = "1.0", features = ["derive"] }
serde_json = "1"
TOML
cargo test --locked --offline --manifest-path "$tmp/Cargo.toml" --test proof-tests
out=${3:-"$tmp/out"}
mkdir "$out"
(cd "$out" && cargo run --locked --offline --manifest-path "$tmp/Cargo.toml" --bin check-known >claims-v3.txt)
cmp "$root/tools/claims-v3.txt" "$out/claims-v3.txt"
echo "20 proof vectors and commitments verified"
