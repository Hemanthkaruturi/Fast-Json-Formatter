//! Formatting: the input is checked and rewritten in one pass, changing only whitespace
//! (RFC-0002 §4).
//!
//! The scanner copies every token as it is, so strings, number text, key text and key order
//! stay the same, including repeated keys (FR-3). No value tree is built (NFR-2).

use crate::scanner::{Output, Summary};
use crate::{check, Refusal};

/// The indent the user chose.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Indent {
    TwoSpaces,
    FourSpaces,
    Tab,
}

impl Indent {
    fn unit(self) -> &'static [u8] {
        match self {
            Indent::TwoSpaces => b"  ",
            Indent::FourSpaces => b"    ",
            Indent::Tab => b"\t",
        }
    }
}

/// Outcome of formatting one input. The failure cases mirror [`crate::Report`].
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Formatted {
    /// The formatted text, as bytes, with no byte-order mark.
    Output(Vec<u8>),
    /// The input is not valid JSON. The validator's line, column and message are kept (FR-4).
    Invalid {
        line: usize,
        column: usize,
        message: &'static str,
    },
    /// Nothing to format: empty, or only whitespace.
    Empty,
    /// The input is larger than the limit and was not read (FR-8).
    TooLarge,
}

/// Checks `bytes` and, if they are valid JSON, returns them with only the whitespace changed.
pub fn format(bytes: &[u8], indent: Indent) -> Formatted {
    to_formatted(check(bytes, Output::Indented(indent.unit())))
}

/// Turns a check result into the outcome. Minify uses it too, so both give the same refusals.
pub(crate) fn to_formatted(checked: Result<Summary, Refusal>) -> Formatted {
    match checked {
        Ok(summary) => Formatted::Output(summary.output),
        Err(Refusal::Invalid {
            line,
            column,
            message,
        }) => Formatted::Invalid {
            line,
            column,
            message,
        },
        Err(Refusal::Empty) => Formatted::Empty,
        Err(Refusal::TooLarge) => Formatted::TooLarge,
    }
}
