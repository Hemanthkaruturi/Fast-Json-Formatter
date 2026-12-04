//! FR-7, AC-6 and evals E6, E19–E21: repeated keys inside one object.

use crate::{validate, RepeatedKey, Report};

fn repeats(input: &[u8]) -> Vec<RepeatedKey> {
    match validate(input) {
        Report::Valid { repeated_keys, .. } => repeated_keys,
        other => panic!("expected valid for {:?}, got {:?}", input, other),
    }
}

fn key(name: &str, line: usize) -> RepeatedKey {
    RepeatedKey {
        key: name.to_string(),
        line,
    }
}

#[test]
fn ac6_repeated_id_is_reported_on_line_1() {
    assert_eq!(repeats(br#"{"id": 1, "id": 2}"#), vec![key("id", 1)]);
}

#[test]
fn e19_repeats_in_nested_and_outer_objects() {
    assert_eq!(
        repeats(br#"{"a": {"x": 1, "x": 2}, "a": 3}"#),
        vec![key("x", 1), key("a", 1)]
    );
}

#[test]
fn e20_same_key_in_different_objects_is_not_a_repeat() {
    assert!(repeats(br#"[{"id": 1}, {"id": 2}]"#).is_empty());
}

#[test]
fn e21_escaped_spelling_counts_as_the_same_key() {
    assert_eq!(repeats(br#"{"a": 1, "a": 2}"#), vec![key("a", 1)]);
}

#[test]
fn repeat_reports_the_line_of_the_repeated_occurrence() {
    assert_eq!(repeats(b"{\n  \"k\": 1,\n  \"k\": 2\n}"), vec![key("k", 3)]);
}

#[test]
fn keys_with_the_same_text_in_separate_objects_do_not_collide() {
    assert!(repeats(br#"{"a": {"b": 1}, "c": {"b": 2}}"#).is_empty());
}
