//! FR-12, AC-13 and evals E13, E28: input that is not valid UTF-8.

use crate::{validate, Report};

#[test]
fn ac13_bad_third_byte_is_at_line_1_column_3() {
    match validate(&[b'[', b'"', 0xFF, b'"', b']']) {
        Report::Invalid {
            line,
            column,
            message,
        } => {
            assert_eq!((line, column), (1, 3));
            assert_eq!(message, "not valid UTF-8 text");
        }
        other => panic!("expected an error, got {:?}", other),
    }
}

#[test]
fn e28_bad_byte_at_the_very_start_is_at_line_1_column_1() {
    match validate(&[0xFF]) {
        Report::Invalid { line, column, .. } => assert_eq!((line, column), (1, 1)),
        other => panic!("expected an error, got {:?}", other),
    }
}

#[test]
fn an_earlier_grammar_error_wins_over_a_later_bad_byte() {
    // The trailing "x" at column 3 comes before the bad byte at column 5.
    match validate(&[b'[', b']', b'x', b'x', 0xFF]) {
        Report::Invalid {
            line,
            column,
            message,
        } => {
            assert_eq!((line, column), (1, 3));
            assert_eq!(message, "unexpected character after the JSON value");
        }
        other => panic!("expected an error, got {:?}", other),
    }
}

#[test]
fn bad_byte_after_a_complete_value_is_reported() {
    match validate(&[b'[', b']', 0xFF]) {
        Report::Invalid {
            line,
            column,
            message,
        } => {
            assert_eq!((line, column), (1, 3));
            assert_eq!(message, "not valid UTF-8 text");
        }
        other => panic!("expected an error, got {:?}", other),
    }
}
