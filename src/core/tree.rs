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

/// The direct children of each row in `parents`, in the order asked, from one scan of the input
/// (spec 009 FR-11: the graph asks once per level, not once per box). An unknown index gives an
/// empty list. Input that has no tree gets the same answer as `tree_part`, in `Err`.
pub fn tree_parts(bytes: &[u8], parents: &[usize]) -> Result<Vec<Vec<Row>>, Tree> {
    let rows = scan(bytes)?;
    Ok(parents
        .iter()
        .map(|&parent| {
            child_indexes(&rows, parent)
                .map(|index| rows[index].clone())
                .collect()
        })
        .collect())
}

/// Keeps the direct children of `parent`.
fn children(rows: Vec<Row>, parent: usize) -> Vec<Row> {
    let indexes: Vec<usize> = child_indexes(&rows, parent).collect();
    rows.into_iter()
        .filter(|row| indexes.binary_search(&row.index).is_ok())
        .collect()
}

/// Indexes of the direct children of `parent`: they start at `parent + 1` and each one's `end`
/// leads to the next.
pub(crate) fn child_indexes(rows: &[Row], parent: usize) -> impl Iterator<Item = usize> + '_ {
    let end = rows.get(parent).map_or(0, |row| row.end);
    // `successors` works out the next index as it yields one, so it must stop itself at `end`.
    std::iter::successors(
        Some(parent + 1).filter(|&first| first < end),
        move |&index| Some(rows[index].end).filter(|&next| next < end),
    )
}

fn rows_of(bytes: &[u8], select: impl FnOnce(Vec<Row>) -> Vec<Row>) -> Tree {
    match scan(bytes) {
        Ok(rows) => Tree::Rows(select(rows)),
        Err(no_tree) => no_tree,
    }
}

/// All rows of a valid input of up to 5 MB, or the answer for an input that has no tree.
pub(crate) fn scan(bytes: &[u8]) -> Result<Vec<Row>, Tree> {
    if bytes.len() > MAX_TREE_BYTES {
        return Err(Tree::NotShown);
    }
    match check(bytes, Output::Rows) {
        Ok(summary) => Ok(summary.rows),
        Err(Refusal::Invalid {
            line,
            column,
            message,
        }) => Err(Tree::Invalid {
            line,
            column,
            message,
        }),
        Err(Refusal::Empty) => Err(Tree::Empty),
        // Cannot happen: the 5 MB check above comes first and is smaller than the core's limit.
        Err(Refusal::TooLarge) => Err(Tree::NotShown),
    }
}
