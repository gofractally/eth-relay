//! Offline importer for the published Electra and Gloas test vectors.
//! JSON is only an input format of this test tool. The verifier and its
//! callers exchange typed PSSZ exclusively.
#[path = "proof-fixtures.rs"]
mod fixtures;
use fixtures::{fact, fixture, witness};
use std::fs;
fn main() {
    let fixture = fixture();
    fixtures::conflicting(&fixture);
    let mut n = 0usize;
    for (family, suite) in [("electra", &fixture), ("gloas", &fixture["gloas"])] {
        for (key, proof) in suite["proofs"].as_object().unwrap() {
            let w = witness(&proof["witness"]);
            let binary = w.proof().unwrap();
            let checked = ethrelay_core::wire::verify(&binary).unwrap();
            assert!(ethrelay_core::wire::matches_fact(&checked, &binary).unwrap());
            let expected = fact(&proof["fact"]);
            assert_eq!(hex::encode(checked.commitment()), proof["claim"]);
            assert_eq!(checked, expected, "{family}-{key}");
            let claim = checked.commitment();
            fs::write(format!("{family}-{key}.proof"), &binary).unwrap();
            fs::write(format!("{family}-{key}.claim"), claim).unwrap();
            println!("{}-{} {}", family, key, hex::encode(claim));
            n += 1;
        }
    }
    assert_eq!(n, 20);
}
