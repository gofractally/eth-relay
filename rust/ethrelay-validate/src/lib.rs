//! Context-free Ethereum evidence verification. This service reads/writes no
//! database and makes no calls. A verified claim alone grants no authority:
//! objective consumers must match its network, anchor, facts and replay state.
//!
//! It is the relay's validator: `server/ethrelay-validate.wasm` of the app's folder,
//! deployed as `ethrelay+255` (the name is also `ethrelay_core::VALIDATOR`).
//! A claim can name it only once its code row has the flag `isVerify`, which
//! only the network's own authority sets.
#[psibase::service(name = "ethrelay+255")]
#[allow(non_snake_case)]
pub mod service {
    use psibase::*;

    #[action]
    #[allow(unused_variables)]
    fn verifySys(
        transactionHash: Checksum256,
        claim: ethrelay_core::EvidenceClaim,
        proof: Vec<u8>,
    ) -> bool {
        // The node selects this code by the verifier hash in the claim.
        // Only the consuming service can compare it with the code that
        // @ethrelay+255 currently holds. The validator has no state.
        assert_eq!(claim.rawData.len(), 32, "Evidence commitment size");
        assert!(
            proof.len() <= ethrelay_core::MAX_WITNESS,
            "Ethereum witness size limit"
        );
        // Generated dispatch has already unpacked the outer action into
        // owned arguments. Validate and borrow the inner proof in place.
        let fact = ethrelay_core::wire::verify(&proof).unwrap_or_else(|e| abort_message(&e));
        assert_eq!(
            claim.rawData,
            fact.commitment(),
            "Ethereum evidence commitment mismatch"
        );
        true
    }
}
