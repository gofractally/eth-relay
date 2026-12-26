/// @action init
/// @brief Initialize the Ethereum relay from a trusted beacon checkpoint and a verified bootstrap fact. The checkpoint must be recent enough to start live.
/// @param network_json JSON network definition with genesis information and the ordered fork schedule.
/// @param checkpoint Trusted 32-byte beacon root as hexadecimal text.
/// @param fact_json JSON bootstrap fact corresponding to the checkpoint and its verified claim.
/// @param history_limit Number of retained execution headers, from 16 through 8,192.
/// @param trust_slots Trust window in slots, from 8,192 through 57,344.
/// @param live_slots Positive freshness window in slots, at most trust_slots.
/// @auth Only the ethrelay service account may perform this action.
/// @return No value. A failed check aborts the transaction.
fn init() {}

/// @action setForks
/// @brief Replace the future fork schedule while preserving every fork that has begun. Evidence prepared against an old schedule may need to be regenerated.
/// @param begun Expected count of forks that have already begun according to the chain clock.
/// @param forks Ordered list of future forks. The complete schedule can contain up to 16 entries.
/// @auth Only the ethrelay service account may perform this action.
/// @return No value. A failed check aborts the transaction.
fn setForks() {}

/// @action update
/// @brief Apply a verified finality update for the configured network and trusted state. The relay rejects an update after the trust window expires.
/// @param fact_json JSON finality fact bound to a verified Ethereum claim.
/// @auth Any sender may submit evidence. The relay checks the evidence before accepting it.
/// @return No value. A failed check aborts the transaction.
fn update() {}

/// @action backfill
/// @brief Authenticate a missing parent from a retained child while the relay is live.
/// @param child Hash of the retained child execution block.
/// @param fact_json JSON parent evidence fact bound to the claim and child.
/// @auth Any sender may submit evidence. The relay checks the evidence before accepting it.
/// @return No value. A failed check aborts the transaction.
fn backfill() {}

/// @action check
/// @brief Require the relay to be live and the execution header to be retained.
/// @param block Execution block hash as 64 lower-case hexadecimal digits.
/// @auth Public read. No account-specific authority is required.
/// @return The retained execution header. A missing header or stale relay aborts the request.
fn check() {}

/// @action getState
/// @brief Read the complete relay configuration and current state.
/// @auth Public read. No account-specific authority is required.
/// @return The initialized Relay record. Reading before initialization aborts.
fn getState() {}

/// @action findState
/// @brief Check whether this relay has been initialized.
/// @auth Public read. No account-specific authority is required.
/// @return The Relay record, or no value before initialization.
fn findState() {}

/// @action findHeader
/// @brief Look up a stored header without a freshness or confirmation check.
/// @param block Execution block hash as 64 lower-case hexadecimal digits.
/// @auth Public read. No account-specific authority is required.
/// @return The matching header if present. Call check before relying on it for a proof.
fn findHeader() {}

/// @action shown
/// @brief Read the public summary used to initialize the client plugin’s live view.
/// @auth Public read. No account-specific authority is required.
/// @return The current summary or no value before initialization.
fn shown() {}

/// @action shownHeaders
/// @brief List recent accepted execution headers in reverse order for the client view.
/// @param count Maximum number of summaries to return.
/// @auth Public read. No account-specific authority is required.
/// @return At most 100 summaries. The list is empty before initialization.
fn shownHeaders() {}

/// @action assertLive
/// @brief Require a configured, unpaused relay with sufficiently recent chain state.
/// @auth Public read. No account-specific authority is required.
/// @return The current Relay state. An unavailable or stale relay aborts.
fn assertLive() {}
