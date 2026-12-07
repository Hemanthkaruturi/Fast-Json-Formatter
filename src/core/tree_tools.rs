//! Tree tools (spec 014, RFC-0010): search, reveal, first rows and path. Each reads the whole
//! input in one scan, the same scan the tree uses, so the page never builds rows it does not show.

use crate::scanner::{Row, RowKind};
use crate::tree::{child_indexes, scan, Tree};

/// The rows above one row, from the top, and the direct children of each (FR-7).
#[derive(Debug, PartialEq, Eq)]
pub struct Reveal {
    pub ancestors: Vec<usize>,
    pub parts: Vec<Vec<Row>>,
}

/// The first rows in document order, and whether the document has more (FR-2).
#[derive(Debug, PartialEq, Eq)]
pub struct FirstRows {
    pub rows: Vec<Row>,
    pub more: bool,
}

/// Indexes of the rows whose key or scalar text contains `query` as plain text, upper and lower
/// case ignored, in document order (FR-4).
pub fn tree_search(bytes: &[u8], query: &str) -> Result<Vec<usize>, Tree> {
    let rows = scan(bytes)?;
    let query = query.to_lowercase();
    let contains = |text: &str| text.to_lowercase().contains(&query);
    Ok(rows
        .iter()
        .filter(|row| row.key.as_deref().is_some_and(contains) || contains(&row.text))
        .map(|row| row.index)
        .collect())
}

/// The rows above the row at `index`, and their children, so the page can open the way to it.
/// The top row and an unknown index have none.
pub fn tree_reveal(bytes: &[u8], index: usize) -> Result<Reveal, Tree> {
    let rows = scan(bytes)?;
    let ancestors: Vec<usize> = steps_to(&rows, index)
        .iter()
        .map(|step| step.parent)
        .collect();
    let parts = ancestors
        .iter()
        .map(|&parent| {
            child_indexes(&rows, parent)
                .map(|child| rows[child].clone())
                .collect()
        })
        .collect();
    Ok(Reveal { ancestors, parts })
}

/// The first `limit` rows of the fully opened document.
pub fn tree_first(bytes: &[u8], limit: usize) -> Result<FirstRows, Tree> {
    let mut rows = scan(bytes)?;
    let more = rows.len() > limit;
    rows.truncate(limit);
    Ok(FirstRows { rows, more })
}

/// The path of the row at `index`, such as `$.users[3]['first name']` (FR-10). An unknown index
/// gives `$`.
pub fn tree_path(bytes: &[u8], index: usize) -> Result<String, Tree> {
    let rows = scan(bytes)?;
    let mut path = String::from("$");
    for step in steps_to(&rows, index) {
        let child = &rows[step.child];
        match (rows[step.parent].kind, &child.key) {
            (RowKind::Object, Some(key)) => push_key(&mut path, key),
            _ => path.push_str(&format!("[{}]", step.position)),
        }
    }
    Ok(path)
}

/// One step down from a parent row to the child that holds (or is) the target.
struct Step {
    parent: usize,
    child: usize,
    /// The child's place among its parent's children, from 0.
    position: usize,
}

/// The steps from the top row down to `target`; none for the top row or an unknown index.
fn steps_to(rows: &[Row], target: usize) -> Vec<Step> {
    let mut steps = Vec::new();
    if target >= rows.len() {
        return steps;
    }
    let mut parent = 0;
    while parent != target {
        let found = child_indexes(rows, parent)
            .enumerate()
            .find(|&(_, child)| child <= target && target < rows[child].end);
        let Some((position, child)) = found else {
            break;
        };
        steps.push(Step {
            parent,
            child,
            position,
        });
        parent = child;
    }
    steps
}

/// Adds `.key` for a plain name, otherwise `['key']` with `'` and `\` escaped.
fn push_key(path: &mut String, key: &str) {
    if is_plain_name(key) {
        path.push('.');
        path.push_str(key);
        return;
    }
    path.push_str("['");
    for c in key.chars() {
        if c == '\'' || c == '\\' {
            path.push('\\');
        }
        path.push(c);
    }
    path.push_str("']");
}

/// An ASCII letter or `_`, then ASCII letters, digits or `_`.
fn is_plain_name(key: &str) -> bool {
    let mut chars = key.chars();
    chars
        .next()
        .is_some_and(|c| c.is_ascii_alphabetic() || c == '_')
        && chars.all(|c| c.is_ascii_alphanumeric() || c == '_')
}
