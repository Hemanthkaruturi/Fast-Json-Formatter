//! FR-3, AC-3 and evals E15–E18, E32. The top-level count and the valid result.

use crate::{validate, Report};

fn count(input: &[u8]) -> usize {
    match validate(input) {
        Report::Valid {
            top_level_items, ..
        } => top_level_items,
        other => panic!("expected valid for {:?}, got {:?}", input, other),
    }
}

#[test]
fn ac3_array_of_three_has_three_items() {
    assert_eq!(count(b"[1, 2, 3]"), 3);
}

#[test]
fn e15_plain_number_counts_one() {
    assert_eq!(count(b"5"), 1);
}

#[test]
fn e16_plain_string_counts_one() {
    assert_eq!(count(br#""text""#), 1);
}

#[test]
fn e17_empty_object_counts_zero() {
    assert_eq!(count(b"{}"), 0);
}

#[test]
fn e18_empty_array_counts_zero() {
    assert_eq!(count(b"[]"), 0);
}

#[test]
fn object_counts_its_keys() {
    assert_eq!(count(br#"{"a": 1, "b": {"c": 2}}"#), 2);
}

#[test]
fn nested_items_do_not_count_at_top_level() {
    assert_eq!(count(b"[[1, 2], [3], []]"), 3);
}

#[test]
fn e32_large_flat_array_counts_every_element() {
    let mut text = String::from("[");
    for i in 0..1_000_000 {
        if i > 0 {
            text.push(',');
        }
        text.push('1');
    }
    text.push(']');
    assert_eq!(count(text.as_bytes()), 1_000_000);
}

#[test]
fn valid_result_reports_size_in_bytes() {
    match validate("[\"é\"]".as_bytes()) {
        Report::Valid { size_bytes, .. } => assert_eq!(size_bytes, 6),
        other => panic!("expected valid, got {:?}", other),
    }
}
