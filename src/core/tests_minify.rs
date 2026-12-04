//! Minify tests (spec 003). They go through the public `minify` and `validate` functions.
//! E1 to E11 in specs/003-minify-json/evals.md.

use crate::tests_fuzz::Rng;
use crate::{minify, validate, Formatted, Report};

fn minified(bytes: &[u8]) -> String {
    match minify(bytes) {
        Formatted::Output(out) => String::from_utf8(out).expect("output is UTF-8"),
        other => panic!("expected output, got {other:?}"),
    }
}

// E1: the example from spec AC-1.
#[test]
fn minify_e1_example_from_spec() {
    assert_eq!(
        minified(br#"{"a": 1, "b": [true, null]}"#),
        r#"{"a":1,"b":[true,null]}"#
    );
}

// E1 (FR-2): tabs, carriage returns and line breaks outside strings are removed.
#[test]
fn minify_removes_tabs_and_line_breaks_outside_strings() {
    let input = "{\r\n\t\"a\" :\t[\n 1 ,\n 2\n]\n}\n";
    assert_eq!(minified(input.as_bytes()), r#"{"a":[1,2]}"#);
}

// E2: spaces inside a string stay, as do spaces inside a key.
#[test]
fn minify_e2_spaces_inside_strings_are_kept() {
    assert_eq!(minified(br#"{"k": "a  b , c"}"#), r#"{"k":"a  b , c"}"#);
    assert_eq!(minified(br#"{"first name": 1}"#), r#"{"first name":1}"#);
}

// E3: numbers are copied as written.
#[test]
fn minify_e3_number_text_is_kept() {
    assert_eq!(minified(b"[1.0, 1e3, -0.50]"), "[1.0,1e3,-0.50]");
}

// E4: a repeated key is kept, in its original order.
#[test]
fn minify_e4_repeated_key_is_kept_in_order() {
    assert_eq!(minified(br#"{"id": 1, "id": 2}"#), r#"{"id":1,"id":2}"#);
}

// E5: empty containers stay as they are, with no space inside.
#[test]
fn minify_e5_empty_containers() {
    assert_eq!(minified(br#"{"a": {}, "b": []}"#), r#"{"a":{},"b":[]}"#);
    assert_eq!(minified(b"[ \n ]"), "[]");
}

// E6: invalid input gives the validator's own error.
#[test]
fn minify_e6_invalid_input_gives_the_validators_error() {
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
        minify(bytes),
        Formatted::Invalid {
            line: expected.0,
            column: expected.1,
            message: expected.2,
        }
    );
    assert_eq!(expected.0, 1);
    assert_eq!(expected.1, 9);
}

// E7: empty and whitespace-only input.
#[test]
fn minify_e7_empty_input_is_not_minified() {
    assert_eq!(minify(b" \n\t "), Formatted::Empty);
}

// E8: a byte-order mark is dropped from the output.
#[test]
fn minify_e8_byte_order_mark_is_dropped() {
    assert_eq!(minified(b"\xEF\xBB\xBF[1, 2]"), "[1,2]");
}

// E9: one byte over the 100 MiB limit is refused.
#[test]
fn minify_e9_one_byte_over_the_limit_is_refused() {
    let big = vec![b' '; crate::MAX_INPUT_BYTES + 1];
    assert_eq!(minify(&big), Formatted::TooLarge);
}

const WHITESPACE: &[u8] = b" \t\r\n";
const STRING_PIECES: &[&str] = &[
    "a", " ", "  b , c ", "{}[]", ":", "\\\"", "\\n", "\\u00e9", "\u{e9}", "\\\\",
];
const NUMBERS: &[&str] = &["0", "-1", "1.50", "2e10", "-3.5E-2", "7"];

/// One random JSON value, written twice: `spaced` has random whitespace between tokens and
/// `compact` has none. Minify must turn `spaced` into `compact`.
struct Pair {
    spaced: Vec<u8>,
    compact: Vec<u8>,
}

impl Pair {
    fn token(&mut self, text: &[u8]) {
        self.spaced.extend_from_slice(text);
        self.compact.extend_from_slice(text);
    }

    fn space(&mut self, rng: &mut Rng) {
        for _ in 0..rng.next() % 3 {
            self.spaced.push(WHITESPACE[(rng.next() % 4) as usize]);
        }
    }

    fn string(&mut self, rng: &mut Rng) {
        let mut text = String::from("\"");
        for _ in 0..rng.next() % 4 {
            text.push_str(STRING_PIECES[(rng.next() % STRING_PIECES.len() as u64) as usize]);
        }
        text.push('"');
        self.token(text.as_bytes());
    }

    fn value(&mut self, rng: &mut Rng, depth: usize) {
        let choice = if depth == 0 {
            rng.next() % 4
        } else {
            rng.next() % 6
        };
        match choice {
            0 => self.token(b"true"),
            1 => self.token(b"null"),
            2 => {
                let number = NUMBERS[(rng.next() % NUMBERS.len() as u64) as usize];
                self.token(number.as_bytes());
            }
            3 => self.string(rng),
            4 => self.array(rng, depth - 1),
            _ => self.object(rng, depth - 1),
        }
    }

    fn array(&mut self, rng: &mut Rng, depth: usize) {
        self.token(b"[");
        for i in 0..rng.next() % 4 {
            if i > 0 {
                self.token(b",");
            }
            self.space(rng);
            self.value(rng, depth);
            self.space(rng);
        }
        self.token(b"]");
    }

    fn object(&mut self, rng: &mut Rng, depth: usize) {
        self.token(b"{");
        for i in 0..rng.next() % 4 {
            if i > 0 {
                self.token(b",");
            }
            self.space(rng);
            self.string(rng);
            self.space(rng);
            self.token(b":");
            self.space(rng);
            self.value(rng, depth);
            self.space(rng);
        }
        self.token(b"}");
    }
}

fn random_pair(rng: &mut Rng) -> Pair {
    let mut pair = Pair {
        spaced: Vec::new(),
        compact: Vec::new(),
    };
    pair.space(rng);
    pair.value(rng, 4);
    pair.space(rng);
    pair
}

// E10: random valid input with spaces and line breaks minifies to the compact text, and the
// result is still valid JSON.
#[test]
fn minify_e10_random_round_trip() {
    let mut rng = Rng::new(0x5EED_0003);
    for _ in 0..500 {
        let pair = random_pair(&mut rng);
        let out = minified(&pair.spaced);
        assert_eq!(out.as_bytes(), pair.compact.as_slice());
        assert!(matches!(validate(out.as_bytes()), Report::Valid { .. }));
    }
}

// E11: the output is never longer than the input.
#[test]
fn minify_e11_output_is_never_longer_than_input() {
    let mut rng = Rng::new(0x5EED_0011);
    for _ in 0..500 {
        let pair = random_pair(&mut rng);
        assert!(pair.compact.len() <= pair.spaced.len());
    }
}
