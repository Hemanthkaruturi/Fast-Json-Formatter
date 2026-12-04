//! The answer the core gives for one check. The page turns it into the result panel.

/// A key that appears twice in the same object. The later occurrence is reported.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RepeatedKey {
    /// The key name, with escapes decoded (so `"a"` is reported as `a`).
    pub key: String,
    /// Line of the repeated occurrence.
    pub line: usize,
}

/// Outcome of checking one input.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Report {
    /// The input is valid JSON.
    Valid {
        /// Size of the input in bytes, including any byte-order mark.
        size_bytes: usize,
        /// Object: number of keys. Array: number of elements. Plain value: 1.
        top_level_items: usize,
        /// Repeated keys found inside objects. The input is still valid.
        repeated_keys: Vec<RepeatedKey>,
    },
    /// The input is not valid JSON. Line and column start at 1; column counts characters.
    Invalid {
        line: usize,
        column: usize,
        message: &'static str,
    },
    /// Nothing to check: empty, or only whitespace.
    Empty,
    /// The input is larger than the limit and was not read.
    TooLarge,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn report_valid_carries_its_facts() {
        let r = Report::Valid {
            size_bytes: 2,
            top_level_items: 1,
            repeated_keys: vec![],
        };
        assert!(matches!(
            r,
            Report::Valid {
                top_level_items: 1,
                ..
            }
        ));
    }

    #[test]
    fn report_invalid_carries_position_and_message() {
        let r = Report::Invalid {
            line: 1,
            column: 9,
            message: "expected a property name in quotes",
        };
        assert_eq!(
            r,
            Report::Invalid {
                line: 1,
                column: 9,
                message: "expected a property name in quotes"
            }
        );
    }
}
