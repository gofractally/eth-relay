/// @action verifySys
/// @brief Check an Ethereum witness against its committed fact without reading chain state. Consumers must independently enforce the network, anchor and replay rules.
/// @param transactionHash Transaction digest supplied by the runtime. This evidence check does not depend on it.
/// @param claim Claim naming the stored code hash of ethrelay+255 with the 32-byte fact commitment in rawData.
/// @param proof Strict PSSZ witness bytes, limited to 196,608 bytes. The checked fact must match the commitment.
/// @auth The network must authorize ethrelay+255 as a verifier. The runtime invokes this check for claims naming that hash.
/// @return True after successful verification. A failed check aborts the transaction.
fn verifySys() {}
