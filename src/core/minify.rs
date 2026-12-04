//! Minifying: the input is checked and rewritten in one pass, with no whitespace outside strings
//! (RFC-0003 §4). It uses the same scanner as formatting, so values, number text and key order
//! stay the same, and the same input gives the same refusal (FR-3, FR-4).

use crate::check;
use crate::format::{to_formatted, Formatted};
use crate::scanner::Output;

/// Checks `bytes` and, if they are valid JSON, returns them with every space, tab and line break
/// outside strings removed.
pub fn minify(bytes: &[u8]) -> Formatted {
    to_formatted(check(bytes, Output::Minified))
}
