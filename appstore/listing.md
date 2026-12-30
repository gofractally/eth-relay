# Ethereum relay

Inspect the finalized beacon slot, sync committee period and execution headers held by the relay. The status page shows when the current checkpoint becomes stale and whether the relay has stopped. It is read-only and opens without a wallet.

**Playground is read-only.** The network has no Ethereum checkpoint configured and the proof validator is disabled. No live headers or transfers are available.

## How a configured relay works

- **Anyone can bring a proof.** A transaction states a fact ("this
  checkpoint is final") and carries the evidence: the committee's BLS
  signature and the hash proofs beneath it.
- **The validator checks the evidence before the action runs.** It is a
  second piece of code in this app (`ethrelay+255`) that reads nothing and
  writes nothing; it only says whether the evidence proves the fact.
- **The relay then checks the fact fits what it already holds**: the same
  network, a committee it already knows, a later slot.

## What it trusts

Ethereum's light-client security: a two-thirds majority of the 512-member
sync committee. Its starting checkpoint is chosen once by whoever sets the
relay up, and must be one they have verified independently.

## What a network has to do

The Psinet preview provides read-only status. Evidence remains disabled until the network authorizes the validator and selects a trusted checkpoint.

The validator works only after the network's producers have marked it as a
validator (a flag only they can set). Deploying the app does not do that.

## Who holds funds

Nobody: the relay holds no funds and no keys.
