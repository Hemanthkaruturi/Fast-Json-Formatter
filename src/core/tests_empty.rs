//! FR-5, AC-4: empty input and whitespace-only input.

use crate::{validate, Report};

#[test]
fn empty_input_is_empty() {
    assert_eq!(validate(b""), Report::Empty);
}

#[test]
fn spaces_tabs_and_line_breaks_only_is_empty() {
    assert_eq!(validate(b"   \n\t\r\n  "), Report::Empty);
}

#[test]
fn byte_order_mark_only_is_empty() {
    assert_eq!(validate(&[0xEF, 0xBB, 0xBF]), Report::Empty);
}
