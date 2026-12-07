//! Core JSON checking logic. Pure: no I/O, no network, no environment reads.
//!
//! The one public entry point is [`validate`]. It takes the raw bytes of the input
//! (pasted text or a file) and returns a [`Report`].

mod format;
mod minify;
mod report;
mod scanner;
mod tree;
mod tree_tools;

pub use format::{format, Formatted, Indent};
pub use minify::minify;
pub use report::{RepeatedKey, Report};
pub use scanner::{Row, RowKind};
pub use tree::{tree, tree_part, tree_parts, Tree, MAX_TREE_BYTES};
pub use tree_tools::{tree_first, tree_path, tree_reveal, tree_search, FirstRows, Reveal};

/// Largest input that is read at all: 100 MB, taken as 100 × 1024 × 1024 bytes.
pub const MAX_INPUT_BYTES: usize = 100 * 1024 * 1024;

const UTF8_BOM: &[u8] = &[0xEF, 0xBB, 0xBF];

/// Why an input was not accepted. Checking and formatting give the same reasons.
pub(crate) enum Refusal {
    Invalid {
        line: usize,
        column: usize,
        message: &'static str,
    },
    Empty,
    TooLarge,
}

impl From<Refusal> for Report {
    fn from(refusal: Refusal) -> Report {
        match refusal {
            Refusal::Invalid {
                line,
                column,
                message,
            } => Report::Invalid {
                line,
                column,
                message,
            },
            Refusal::Empty => Report::Empty,
            Refusal::TooLarge => Report::TooLarge,
        }
    }
}

/// Checks `bytes` in one pass. With an indented output, the same pass also builds the
/// rewritten text in the summary's `output`.
pub(crate) fn check(bytes: &[u8], output: scanner::Output) -> Result<scanner::Summary, Refusal> {
    if bytes.len() > MAX_INPUT_BYTES {
        return Err(Refusal::TooLarge);
    }
    let body = strip_bom(bytes);
    if body.iter().all(|&b| scanner::is_json_space(b)) {
        return Err(Refusal::Empty);
    }
    let invalid_at = match std::str::from_utf8(body) {
        Ok(_) => None,
        Err(e) => Some(e.valid_up_to()),
    };
    scanner::scan(body, invalid_at, output).map_err(|failure| Refusal::Invalid {
        line: failure.line,
        column: failure.column,
        message: failure.message,
    })
}

/// Checks `bytes` and says whether they are valid JSON.
pub fn validate(bytes: &[u8]) -> Report {
    match check(bytes, scanner::Output::None) {
        Ok(summary) => Report::Valid {
            size_bytes: bytes.len(),
            top_level_items: summary.top_level_items,
            repeated_keys: summary.repeated_keys,
        },
        Err(refusal) => refusal.into(),
    }
}

/// Drops a leading UTF-8 byte-order mark, if there is one.
pub(crate) fn strip_bom(bytes: &[u8]) -> &[u8] {
    bytes.strip_prefix(UTF8_BOM).unwrap_or(bytes)
}

#[cfg(test)]
mod tests_bom;
#[cfg(test)]
mod tests_count;
#[cfg(test)]
mod tests_empty;
#[cfg(test)]
mod tests_format;
#[cfg(test)]
mod tests_fuzz;
#[cfg(test)]
mod tests_grammar;
#[cfg(test)]
mod tests_keys;
#[cfg(test)]
mod tests_limit;
#[cfg(test)]
mod tests_minify;
#[cfg(test)]
mod tests_tree;
#[cfg(test)]
mod tests_tree_tools;
#[cfg(test)]
mod tests_utf8;
