//! FR-4 and NFR-4: every input gets an answer, and none makes the code panic. Plus E31, deep nesting.

use crate::{validate, Report};

/// A small xorshift generator, so the test needs no extra crate and is repeatable.
pub(crate) struct Rng(u64);

impl Rng {
    pub(crate) fn new(seed: u64) -> Self {
        Rng(seed)
    }

    pub(crate) fn next(&mut self) -> u64 {
        let mut x = self.0;
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        self.0 = x;
        x
    }
}

const ALPHABET: &[u8] = b"{}[]\":,0123456789-+.eEtrufalsn \t\r\n\\uabcdefABCDEF/xX";

#[test]
fn fuzz_random_inputs_never_panic_and_always_answer() {
    let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
    for _ in 0..10_000 {
        let len = (rng.next() % 64) as usize;
        let mut input = Vec::with_capacity(len);
        for _ in 0..len {
            // Mostly JSON characters, sometimes any byte, so odd inputs are reached.
            let r = rng.next();
            let b = if r.is_multiple_of(8) {
                (r >> 8) as u8
            } else {
                ALPHABET[(r >> 8) as usize % ALPHABET.len()]
            };
            input.push(b);
        }
        let answer = validate(&input);
        assert!(matches!(
            answer,
            Report::Valid { .. } | Report::Invalid { .. } | Report::Empty
        ));
    }
}

#[test]
fn e31_deep_nesting_is_valid_and_does_not_crash() {
    let depth = 10_000;
    let mut input = vec![b'['; depth];
    input.extend(std::iter::repeat_n(b']', depth));
    match validate(&input) {
        Report::Valid {
            top_level_items, ..
        } => assert_eq!(top_level_items, 1),
        other => panic!("expected valid, got {:?}", other),
    }
}
