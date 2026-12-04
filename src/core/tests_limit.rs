//! FR-6, AC-5 and evals E5, E30: the size limit in the core (a second guard after the browser's check).

use crate::{validate, Report, MAX_INPUT_BYTES};

#[test]
fn one_byte_over_the_limit_is_refused_without_scanning() {
    // The bytes are not JSON, so a scan would fail; a refusal proves nothing was scanned.
    let input = vec![b'x'; MAX_INPUT_BYTES + 1];
    assert_eq!(validate(&input), Report::TooLarge);
}

#[test]
fn exactly_the_limit_is_not_refused() {
    let mut input = vec![b' '; MAX_INPUT_BYTES];
    input[0] = b'[';
    input[MAX_INPUT_BYTES - 1] = b']';
    assert!(matches!(validate(&input), Report::Valid { .. }));
}
