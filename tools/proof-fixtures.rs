//! Historical RPC/test-fixture JSON adapter, used only by offline tests.
use ethrelay_core::{Fact, Network, Witness};
use serde_json::{from_value, json, Value};
pub fn network(mut n: Value) -> Value {
    for fork in n["forks"].as_array_mut().unwrap() {
        let f = fork.as_object_mut().unwrap();
        let layout = match (
            f.remove("electra").unwrap().as_bool().unwrap(),
            f.remove("gloas").unwrap_or(json!(false)).as_bool().unwrap(),
        ) {
            (false, false) => "Deneb",
            (true, false) => "Electra",
            (true, true) => "Gloas",
            _ => panic!("Invalid fork"),
        };
        f.insert("layout".into(), json!(layout));
    }
    n
}
pub fn witness(raw: &Value) -> Witness {
    let mut w = raw["witness"].clone();
    if let Some(n) = w.get_mut("network") {
        *n = network(n.take());
        let e = w["execution"].take();
        let variant = match (e.get("fields"), e.get("header")) {
            (Some(_), None) => "Payload",
            (None, Some(_)) => "BuiltOn",
            _ => panic!("Bad execution proof"),
        };
        w["execution"] = json!({(variant):e});
    }
    from_value(json!({(raw["kind"].as_str().unwrap()):w})).unwrap()
}

pub fn fact(raw: &Value) -> Fact {
    from_value(json!({(raw["kind"].as_str().unwrap()):raw["fact"].clone()})).unwrap()
}
pub fn load(name: &str) -> Value {
    let path = std::path::Path::new(
        &std::env::var_os("ETHRELAY_FIXTURES").expect("use tools/check-proofs.sh"),
    )
    .join(name);
    serde_json::from_slice(&std::fs::read(path).unwrap()).unwrap()
}
pub fn fixture() -> Value {
    let mut all = load("relay-fixture.json");
    for family in ["electra", "gloas"] {
        let f = if family == "electra" {
            &mut all
        } else {
            &mut all["gloas"]
        };
        let n: Network = from_value(network(f["network"].clone())).unwrap();
        for (key, p) in f["proofs"].as_object_mut().unwrap() {
            let label = format!("{family}-{key}");
            let expected = include_str!("claims-v3.txt")
                .lines()
                .find_map(|line| {
                    let (name, claim) = line.split_once(' ')?;
                    (name == label).then_some(claim)
                })
                .unwrap();
            p["claim"] = json!(expected);
            if matches!(p["fact"]["kind"].as_str(), Some("Bootstrap" | "Update")) {
                p["fact"]["fact"]["network"] = json!(ethrelay_core::hex(n.root()));
            }
        }
    }
    all
}
/// The original test generator's additional signature of block 2 at
/// slot 9020. Its committee, block and all other paths are identical to
/// deposit_update. The canonical commitment guards the changed fields.
pub fn conflicting(f: &Value) -> Value {
    let mut p = f["proofs"]["deposit_update"].clone();
    let w = &mut p["witness"]["witness"];
    w["attested"]["slot"] = json!(9022);
    w["attested"]["state_root"] =
        json!("dc135c076970b6982d2b41ddb953bfffd638498d24d908f5134080af55957ea0");
    w["finalized"]["slot"] = json!(9020);
    w["next_branch"][1] = json!("35bb8c824b09f248a3772eba041d415b9d494ef0ecc00f7081aa8c50d2890bed");
    w["signature"]=json!("812281ca549424ed51601f342d91c8635cef28d3cb8b350f502b57b21dc965151ae67fa474dcd13ebee72881291282a11523e662df33205988369ce1c5bbaba9640e8baf2e9a2d1125557d421ba874959ed0c6ca088c719cd3cc92761ff0b9f7");
    w["signature_slot"] = json!(9023);
    let Fact::Update(fact) = witness(&p["witness"]).check().unwrap() else {
        panic!()
    };
    p["fact"]["fact"] = json!(fact);
    p["claim"] = json!("6fac9008eaf4c6e3b7729508a83c9d867b60da0aa392d90bfd7d1ef598955a7d");
    assert_eq!(
        ethrelay_core::hex(Fact::Update(fact).commitment()),
        p["claim"]
    );
    p
}
