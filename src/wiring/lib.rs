//! WebAssembly entry point for the page. Thin: it hands the bytes to the core and turns
//! the answer into a plain JavaScript object (plan §4).

use js_sys::{Array, Object, Reflect, Uint8Array};
use jsonformatter_core::{
    format as core_format, minify as core_minify, validate as core_validate, Formatted, Indent,
    RepeatedKey, Report,
};
use wasm_bindgen::prelude::*;

/// The answer, in plain Rust, before it becomes a JavaScript object.
#[derive(Debug, PartialEq)]
pub(crate) enum Answer {
    Valid {
        size_bytes: usize,
        top_level_items: usize,
        repeated_keys: Vec<RepeatedKey>,
    },
    Refused(Refusal),
}

/// Why an input was not accepted. Shared by checking and formatting.
#[derive(Debug, PartialEq)]
pub(crate) enum Refusal {
    Invalid {
        line: usize,
        column: usize,
        message: &'static str,
    },
    Empty,
    TooLarge,
}

pub(crate) fn answer_for(bytes: &[u8]) -> Answer {
    match core_validate(bytes) {
        Report::Valid {
            size_bytes,
            top_level_items,
            repeated_keys,
        } => Answer::Valid {
            size_bytes,
            top_level_items,
            repeated_keys,
        },
        Report::Invalid {
            line,
            column,
            message,
        } => Answer::Refused(Refusal::Invalid {
            line,
            column,
            message,
        }),
        Report::Empty => Answer::Refused(Refusal::Empty),
        Report::TooLarge => Answer::Refused(Refusal::TooLarge),
    }
}

/// Checks the bytes of a pasted text or an opened file. Returns a plain object:
/// `kind` is "valid", "invalid", "empty" or "too_large"; `ok` is true only for "valid".
#[wasm_bindgen]
pub fn validate(bytes: &[u8]) -> Result<JsValue, JsValue> {
    let obj = Object::new();
    match answer_for(bytes) {
        Answer::Valid {
            size_bytes,
            top_level_items,
            repeated_keys,
        } => {
            set(&obj, "kind", "valid".into())?;
            set(&obj, "ok", true.into())?;
            set(&obj, "size_bytes", (size_bytes as f64).into())?;
            set(&obj, "top_level_items", (top_level_items as f64).into())?;
            let list = Array::new();
            for rk in repeated_keys {
                let item = Object::new();
                set(&item, "key", rk.key.into())?;
                set(&item, "line", (rk.line as f64).into())?;
                list.push(&item);
            }
            set(&obj, "repeated_keys", list.into())?;
        }
        Answer::Refused(refusal) => set_refusal(&obj, refusal)?,
    }
    Ok(obj.into())
}

/// The outcome of formatting or minifying, in plain Rust before it becomes a JavaScript object.
#[derive(Debug, PartialEq)]
pub(crate) enum Rewrite {
    Text(Vec<u8>),
    Refused(Refusal),
}

pub(crate) fn rewrite_for(formatted: Formatted) -> Rewrite {
    match formatted {
        Formatted::Output(text) => Rewrite::Text(text),
        Formatted::Invalid {
            line,
            column,
            message,
        } => Rewrite::Refused(Refusal::Invalid {
            line,
            column,
            message,
        }),
        Formatted::Empty => Rewrite::Refused(Refusal::Empty),
        Formatted::TooLarge => Rewrite::Refused(Refusal::TooLarge),
    }
}

/// Formats the bytes with the indent the user chose: "2", "4" or "tab" (spec FR-2).
/// For valid input, `kind` is "formatted", `ok` is true and `output` holds the text as bytes.
/// Any other input gets the same refusal objects as `validate`.
#[wasm_bindgen]
pub fn format_json(bytes: &[u8], indent: &str) -> Result<JsValue, JsValue> {
    let indent = parse_indent(indent)
        .ok_or_else(|| JsValue::from_str(&format!("unknown indent: {indent}")))?;
    rewrite_object("formatted", rewrite_for(core_format(bytes, indent)))
}

/// Minifies the bytes: whitespace outside strings is removed (spec FR-2).
/// For valid input, `kind` is "minified", `ok` is true and `output` holds the text as bytes.
/// Any other input gets the same refusal objects as `validate`.
#[wasm_bindgen]
pub fn minify_json(bytes: &[u8]) -> Result<JsValue, JsValue> {
    rewrite_object("minified", rewrite_for(core_minify(bytes)))
}

/// Builds the JavaScript object for a formatting or minifying outcome. `kind` names the
/// outcome for valid input; refusals are written the same way for both.
fn rewrite_object(kind: &str, rewrite: Rewrite) -> Result<JsValue, JsValue> {
    let obj = Object::new();
    match rewrite {
        Rewrite::Text(text) => {
            set(&obj, "kind", kind.into())?;
            set(&obj, "ok", true.into())?;
            set(&obj, "output", Uint8Array::from(text.as_slice()).into())?;
        }
        Rewrite::Refused(refusal) => set_refusal(&obj, refusal)?,
    }
    Ok(obj.into())
}

/// Turns the indent name from the page into the core's choice. Anything else is refused,
/// so a bad value never reaches the core.
fn parse_indent(name: &str) -> Option<Indent> {
    match name {
        "2" => Some(Indent::TwoSpaces),
        "4" => Some(Indent::FourSpaces),
        "tab" => Some(Indent::Tab),
        _ => None,
    }
}

/// Writes the `kind`, `ok` and detail fields for a refusal, the same way for every caller.
fn set_refusal(obj: &Object, refusal: Refusal) -> Result<(), JsValue> {
    match refusal {
        Refusal::Invalid {
            line,
            column,
            message,
        } => {
            set(obj, "kind", "invalid".into())?;
            set(obj, "ok", false.into())?;
            set(obj, "line", (line as f64).into())?;
            set(obj, "column", (column as f64).into())?;
            set(obj, "message", message.into())?;
        }
        Refusal::Empty => {
            set(obj, "kind", "empty".into())?;
            set(obj, "ok", false.into())?;
        }
        Refusal::TooLarge => {
            set(obj, "kind", "too_large".into())?;
            set(obj, "ok", false.into())?;
        }
    }
    Ok(())
}

fn set(obj: &Object, key: &str, value: JsValue) -> Result<(), JsValue> {
    Reflect::set(obj, &JsValue::from_str(key), &value).map(|_| ())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn valid_array_answer_has_its_count() {
        match answer_for(b"[1, 2, 3]") {
            Answer::Valid {
                top_level_items, ..
            } => assert_eq!(top_level_items, 3),
            other => panic!("expected valid, got {other:?}"),
        }
    }

    #[test]
    fn invalid_answer_carries_line_and_column() {
        assert_eq!(
            answer_for(br#"{"a": 1,}"#),
            Answer::Refused(Refusal::Invalid {
                line: 1,
                column: 9,
                message: "expected a property name in quotes"
            })
        );
    }

    #[test]
    fn empty_input_maps_to_the_empty_answer() {
        assert_eq!(answer_for(b"  "), Answer::Refused(Refusal::Empty));
    }

    // E13: minified text for valid input, and the same refusals as validate otherwise.
    #[test]
    fn e13_minify_gives_the_text_for_valid_input() {
        assert_eq!(
            rewrite_for(core_minify(br#"{"a": 1, "b": [true, null]}"#)),
            Rewrite::Text(br#"{"a":1,"b":[true,null]}"#.to_vec())
        );
    }

    #[test]
    fn e13_minify_refusal_matches_the_validators_position() {
        assert_eq!(
            rewrite_for(core_minify(br#"{"a": 1,}"#)),
            Rewrite::Refused(Refusal::Invalid {
                line: 1,
                column: 9,
                message: "expected a property name in quotes"
            })
        );
    }

    #[test]
    fn e13_too_large_and_empty_map_to_their_refusals() {
        assert_eq!(
            rewrite_for(Formatted::TooLarge),
            Rewrite::Refused(Refusal::TooLarge)
        );
        assert_eq!(
            rewrite_for(core_minify(b"  ")),
            Rewrite::Refused(Refusal::Empty)
        );
    }

    // E9: an indent name the page does not offer is refused before any formatting.
    #[test]
    fn e9_parse_indent_accepts_only_the_three_names() {
        assert_eq!(parse_indent("2"), Some(Indent::TwoSpaces));
        assert_eq!(parse_indent("4"), Some(Indent::FourSpaces));
        assert_eq!(parse_indent("tab"), Some(Indent::Tab));
        assert_eq!(parse_indent("3"), None);
        assert_eq!(parse_indent(""), None);
    }
}
