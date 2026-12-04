//! The tree view: one row per value, for a valid input of up to 5 MB (spec 004, RFC-0004).
//! The same one-pass scanner builds the rows, so the tree and the validator cannot disagree.

use crate::scanner::{Output, Row};
use crate::{check, Refusal};

/// Largest input the tree is built for: 5 MB, taken as 5 × 1024 × 1024 bytes (FR-9).
pub const MAX_TREE_BYTES: usize = 5 * 1024 * 1024;

/// Outcome of building the tree for one input.
#[derive(Debug, PartialEq, Eq)]
pub enum Tree {
    /// The rows, in document order.
    Rows(Vec<Row>),
    /// The input is not valid JSON. The validator's line, column and message are kept.
    Invalid {
        line: usize,
        column: usize,
        message: &'static str,
    },
    /// Nothing to show: empty, or only whitespace.
    Empty,
    /// The input is over 5 MB, so it was not scanned for rows.
    NotShown,
}

/// Checks `bytes` and, if they are valid JSON of up to 5 MB, returns one row per value.
pub fn tree(bytes: &[u8]) -> Tree {
    rows_of(bytes, |rows| rows)
}

/// The rows the page draws at one time: the top-level row when `parent` is `None`, otherwise the
/// direct children of the row at index `parent`. Opening a row asks for its children only.
pub fn tree_part(bytes: &[u8], parent: Option<usize>) -> Tree {
    rows_of(bytes, |rows| match parent {
        None => rows.into_iter().take(1).collect(),
        Some(parent) => children(rows, parent),
    })
}

/// Keeps the direct children of `parent`: they start at `parent + 1` and each one's `end` leads to the next.
fn children(rows: Vec<Row>, parent: usize) -> Vec<Row> {
    let Some(end) = rows.get(parent).map(|row| row.end) else {
        return Vec::new();
    };
    let mut indexes = Vec::new();
    let mut index = parent + 1;
    while index < end {
        indexes.push(index);
        index = rows[index].end;
    }
    rows.into_iter()
        .filter(|row| indexes.binary_search(&row.index).is_ok())
        .collect()
}

fn rows_of(bytes: &[u8], select: impl FnOnce(Vec<Row>) -> Vec<Row>) -> Tree {
    if bytes.len() > MAX_TREE_BYTES {
        return Tree::NotShown;
    }
    match check(bytes, Output::Rows) {
        Ok(summary) => Tree::Rows(select(summary.rows)),
        Err(Refusal::Invalid {
            line,
            column,
            message,
        }) => Tree::Invalid {
            line,
            column,
            message,
        },
        Err(Refusal::Empty) => Tree::Empty,
        // Cannot happen: the 5 MB check above comes first and is smaller than the core's limit.
        Err(Refusal::TooLarge) => Tree::NotShown,
    }
}
