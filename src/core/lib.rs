//! Core JSON checking logic. Pure: no I/O, no network, no environment reads.
//!
//! The one public entry point is [`validate`]. It takes the raw bytes of the input
//! (pasted text or a file) and returns a [`Report`].

mod report;
mod scanner;

pub use report::{RepeatedKey, Report};

/// Largest input that is read at all: 100 MB, taken as 100 × 1024 × 1024 bytes.
pub const MAX_INPUT_BYTES: usize = 100 * 1024 * 1024;

const UTF8_BOM: &[u8] = &[0xEF, 0xBB, 0xBF];

/// Checks `bytes` and says whether they are valid JSON.
pub fn validate(bytes: &[u8]) -> Report {
    if bytes.len() > MAX_INPUT_BYTES {
        return Report::TooLarge;
    }
    let body = strip_bom(bytes);
    if body.iter().all(|&b| scanner::is_json_space(b)) {
        return Report::Empty;
    }
    let invalid_at = match std::str::from_utf8(body) {
        Ok(_) => None,
        Err(e) => Some(e.valid_up_to()),
    };
    match scanner::scan(body, invalid_at) {
        Ok(summary) => Report::Valid {
            size_bytes: bytes.len(),
            top_level_items: summary.top_level_items,
            repeated_keys: summary.repeated_keys,
        },
        Err(failure) => Report::Invalid {
            line: failure.line,
            column: failure.column,
            message: failure.message,
        },
    }
}

/// Drops a leading UTF-8 byte-order mark, if there is one.
fn strip_bom(bytes: &[u8]) -> &[u8] {
    bytes.strip_prefix(UTF8_BOM).unwrap_or(bytes)
}

#[cfg(test)]
mod tests_bom;
#[cfg(test)]
mod tests_count;
#[cfg(test)]
mod tests_empty;
#[cfg(test)]
mod tests_fuzz;
#[cfg(test)]
mod tests_grammar;
#[cfg(test)]
mod tests_keys;
#[cfg(test)]
mod tests_limit;
#[cfg(test)]
mod tests_utf8;
