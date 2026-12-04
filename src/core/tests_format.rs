//! Formatting tests (spec 002). They go through the public `format` and `validate` functions.
//! E1 to E13 in specs/002-format-json/evals.md.

use crate::{format, validate, Formatted, Indent, Report};

fn output(bytes: &[u8], indent: Indent) -> String {
    match format(bytes, indent) {
        Formatted::Output(out) => String::from_utf8(out).expect("output is UTF-8"),
        other => panic!("expected output, got {other:?}"),
    }
}

// E10: invalid input gives the validator's own error.
#[test]
fn e10_invalid_input_gives_the_validators_error() {
    let bytes = br#"{"a": 1,}"#;
    let expected = match validate(bytes) {
        Report::Invalid {
            line,
            column,
            message,
        } => (line, column, message),
        other => panic!("validator should refuse this, got {other:?}"),
    };
    assert_eq!(
        format(bytes, Indent::TwoSpaces),
        Formatted::Invalid {
            line: expected.0,
            column: expected.1,
            message: expected.2,
        }
    );
    assert_eq!(expected.0, 1);
    assert_eq!(expected.1, 9);
}

// E11: empty and whitespace-only input.
#[test]
fn e11_empty_input_is_not_formatted() {
    assert_eq!(format(b" \n\t ", Indent::TwoSpaces), Formatted::Empty);
}

// E12: one byte over the 100 MiB limit is refused.
#[test]
fn e12_one_byte_over_the_limit_is_refused() {
    let big = vec![b' '; crate::MAX_INPUT_BYTES + 1];
    assert_eq!(format(&big, Indent::TwoSpaces), Formatted::TooLarge);
}

// E13: a byte-order mark is dropped from the output.
#[test]
fn e13_byte_order_mark_is_dropped() {
    let text = output(b"\xEF\xBB\xBF[1]", Indent::TwoSpaces);
    assert_eq!(text, "[\n  1\n]");
}

// E1: the default two-space indent, from spec AC-1.
#[test]
fn e1_two_space_indent() {
    assert_eq!(
        output(br#"{"a":1,"b":[true,null]}"#, Indent::TwoSpaces),
        "{\n  \"a\": 1,\n  \"b\": [\n    true,\n    null\n  ]\n}"
    );
}

// E2: four spaces, from spec AC-2.
#[test]
fn e2_four_space_indent() {
    assert_eq!(
        output(br#"{"a":1,"b":[true,null]}"#, Indent::FourSpaces),
        "{\n    \"a\": 1,\n    \"b\": [\n        true,\n        null\n    ]\n}"
    );
}

// E3: tab, from spec AC-2.
#[test]
fn e3_tab_indent() {
    assert_eq!(
        output(br#"{"a":1,"b":[true,null]}"#, Indent::Tab),
        "{\n\t\"a\": 1,\n\t\"b\": [\n\t\ttrue,\n\t\tnull\n\t]\n}"
    );
}

// E4: empty containers stay on one line.
#[test]
fn e4_empty_containers_stay_on_one_line() {
    assert_eq!(
        output(br#"{"a":{},"b":[]}"#, Indent::TwoSpaces),
        "{\n  \"a\": {},\n  \"b\": []\n}"
    );
}

// E5: number text is kept exactly.
#[test]
fn e5_number_text_is_kept() {
    let text = output(b"[1.0, 1e3, -0.50]", Indent::TwoSpaces);
    assert_eq!(text, "[\n  1.0,\n  1e3,\n  -0.50\n]");
}

// E6: a repeated key is kept, in its original order.
#[test]
fn e6_repeated_key_is_kept_in_order() {
    let text = output(br#"{"id": 1, "id": 2}"#, Indent::TwoSpaces);
    assert_eq!(text, "{\n  \"id\": 1,\n  \"id\": 2\n}");
}

// E7: escaped strings are copied byte for byte, including the spaces inside them.
#[test]
fn e7_escaped_strings_are_copied_exactly() {
    let text = output(br#"{"k":"a\"  b\u0041 , : "}"#, Indent::TwoSpaces);
    assert_eq!(text, "{\n  \"k\": \"a\\\"  b\\u0041 , : \"\n}");
}

/// A small xorshift generator, so the test needs no extra crate and is repeatable.
struct Rng(u64);

impl Rng {
    fn next(&mut self) -> u64 {
        let mut x = self.0;
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        self.0 = x;
        x
    }
}

/// Builds a random valid JSON text with spaces and line breaks sprinkled in.
fn random_json(rng: &mut Rng, depth: usize, out: &mut String) {
    let pick = if depth >= 3 {
        rng.next() % 4
    } else {
        rng.next() % 6
    };
    match pick {
        0 => out.push_str(&format!("{}", rng.next() % 1000)),
        1 => out.push_str("-0.50"),
        2 => out.push_str(if rng.next().is_multiple_of(2) {
            "true"
        } else {
            "null"
        }),
        3 => out.push_str("\"s \\\" \\u00e9 : , \""),
        4 => {
            out.push('[');
            let n = rng.next() % 4;
            for k in 0..n {
                if k > 0 {
                    out.push_str(" , ");
                }
                random_json(rng, depth + 1, out);
            }
            out.push(']');
        }
        _ => {
            out.push('{');
            let n = rng.next() % 4;
            for k in 0..n {
                if k > 0 {
                    out.push_str(",\n");
                }
                out.push_str(&format!("\"k{}\" :\t", rng.next() % 3));
                random_json(rng, depth + 1, out);
            }
            out.push('}');
        }
    }
}

/// Removes JSON whitespace that is outside strings, so two texts can be compared by their tokens.
fn without_layout_space(text: &[u8]) -> Vec<u8> {
    let mut out = Vec::new();
    let mut in_string = false;
    let mut escaped = false;
    for &b in text {
        if in_string {
            out.push(b);
            if escaped {
                escaped = false;
            } else if b == b'\\' {
                escaped = true;
            } else if b == b'"' {
                in_string = false;
            }
        } else if b == b'"' {
            in_string = true;
            out.push(b);
        } else if !matches!(b, b' ' | b'\t' | b'\n' | b'\r') {
            out.push(b);
        }
    }
    out
}

// E8: over many random inputs, formatting changes only whitespace, and the output is still valid.
#[test]
fn e8_random_round_trip_changes_only_whitespace() {
    let mut rng = Rng(0x2545_F491_4F6C_DD1D);
    for _ in 0..500 {
        let mut input = String::new();
        random_json(&mut rng, 0, &mut input);
        let bytes = input.as_bytes();
        assert!(
            matches!(validate(bytes), Report::Valid { .. }),
            "generator made invalid JSON: {input}"
        );
        for indent in [Indent::TwoSpaces, Indent::FourSpaces, Indent::Tab] {
            let text = output(bytes, indent).into_bytes();
            assert_eq!(
                without_layout_space(&text),
                without_layout_space(bytes),
                "tokens changed for {input}"
            );
            assert!(matches!(validate(&text), Report::Valid { .. }));
        }
    }
}
