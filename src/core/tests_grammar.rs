//! FR-4, AC-2 and the grammar evals E2, E22–E27. Each invalid case gives its line and column.

use crate::{validate, Report};

fn invalid(input: &[u8]) -> (usize, usize, &'static str) {
    match validate(input) {
        Report::Invalid {
            line,
            column,
            message,
        } => (line, column, message),
        other => panic!("expected an error for {:?}, got {:?}", input, other),
    }
}

fn valid(input: &[u8]) {
    match validate(input) {
        Report::Valid { .. } => {}
        other => panic!("expected valid for {:?}, got {:?}", input, other),
    }
}

#[test]
fn ac2_trailing_comma_in_object_is_at_line_1_column_9() {
    let (line, column, _) = invalid(br#"{"a": 1,}"#);
    assert_eq!((line, column), (1, 9));
}

#[test]
fn e22_input_that_ends_too_early() {
    let (line, column, message) = invalid(br#"{"a": 1"#);
    assert_eq!((line, column), (1, 8));
    assert_eq!(message, "unexpected end of input");
}

#[test]
fn e23_trailing_comma_in_array() {
    let (line, column, _) = invalid(b"[1,2,]");
    assert_eq!((line, column), (1, 6));
}

#[test]
fn e24_two_values_without_comma_on_line_2() {
    let (line, column, _) = invalid(b"{\n  \"a\": 1 2\n}");
    assert_eq!((line, column), (2, 10));
}

#[test]
fn e25_raw_tab_inside_a_string() {
    let (line, column, message) = invalid(b"\"a\tb\"");
    assert_eq!((line, column), (1, 3));
    assert_eq!(message, "control character inside a string");
}

#[test]
fn e26_column_counts_characters_not_bytes() {
    // "é" is two bytes but one character, so the x is in column 7.
    let (line, column, _) = invalid("[\"é\", x]".as_bytes());
    assert_eq!((line, column), (1, 7));
}

#[test]
fn e27_windows_line_endings_count_lines() {
    let (line, column, _) = invalid(b"{\r\n\"a\": 1,\r\n}");
    assert_eq!((line, column), (3, 1));
}

#[test]
fn e2_comment_is_an_error_at_its_slash() {
    let (line, column, _) = invalid(b"// note\n{}");
    assert_eq!((line, column), (1, 1));
}

#[test]
fn e2_two_documents_one_after_another() {
    let (line, column, _) = invalid(b"{}{}");
    assert_eq!((line, column), (1, 3));
}

#[test]
fn leading_zero_number_is_an_error_at_the_second_digit() {
    let (line, column, _) = invalid(b"01");
    assert_eq!((line, column), (1, 2));
}

#[test]
fn html_error_page_is_an_error_at_line_1_column_1() {
    let (line, column, _) = invalid(b"<html>");
    assert_eq!((line, column), (1, 1));
}

#[test]
fn e33_numbers_outside_normal_range_are_valid() {
    valid(b"1e400");
    valid(b"-0");
}

#[test]
fn literals_strings_and_nesting_are_valid() {
    valid(br#"{"a": [true, false, null, "x\n\u00e9\ud83d\ude00", -1.5e+3]}"#);
}

#[test]
fn bad_escape_is_an_error() {
    let (_, _, message) = invalid(br#""\q""#);
    assert_eq!(message, "invalid escape inside a string");
}

#[test]
fn lone_high_surrogate_is_accepted() {
    valid(br#""\ud800""#);
}
