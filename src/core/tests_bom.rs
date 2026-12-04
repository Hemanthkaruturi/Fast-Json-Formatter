//! FR-11, AC-12 and eval E12, E29: a leading byte-order mark is skipped.

use crate::{validate, Report};

const BOM: &[u8] = &[0xEF, 0xBB, 0xBF];

#[test]
fn ac12_bom_then_array_is_valid_with_two_items() {
    let mut input = BOM.to_vec();
    input.extend_from_slice(b"[1, 2]");
    match validate(&input) {
        Report::Valid {
            top_level_items, ..
        } => assert_eq!(top_level_items, 2),
        other => panic!("expected valid, got {:?}", other),
    }
}

#[test]
fn bom_does_not_shift_the_error_position() {
    let mut input = BOM.to_vec();
    input.extend_from_slice(b"{,}");
    match validate(&input) {
        Report::Invalid { line, column, .. } => assert_eq!((line, column), (1, 2)),
        other => panic!("expected an error, got {:?}", other),
    }
}

#[test]
fn bom_only_is_empty_input() {
    assert_eq!(validate(BOM), Report::Empty);
}
