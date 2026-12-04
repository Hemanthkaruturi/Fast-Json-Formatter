//! WebAssembly entry point for the page. Thin: it hands the bytes to the core and turns
//! the answer into a plain JavaScript object (plan §4).

use js_sys::{Array, Object, Reflect};
use jsonformatter_core::{validate as core_validate, RepeatedKey, Report};
use wasm_bindgen::prelude::*;

/// The answer, in plain Rust, before it becomes a JavaScript object.
#[derive(Debug, PartialEq)]
pub(crate) enum Answer {
    Valid {
        size_bytes: usize,
        top_level_items: usize,
        repeated_keys: Vec<RepeatedKey>,
    },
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
        } => Answer::Invalid {
            line,
            column,
            message,
        },
        Report::Empty => Answer::Empty,
        Report::TooLarge => Answer::TooLarge,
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
        Answer::Invalid {
            line,
            column,
            message,
        } => {
            set(&obj, "kind", "invalid".into())?;
            set(&obj, "ok", false.into())?;
            set(&obj, "line", (line as f64).into())?;
            set(&obj, "column", (column as f64).into())?;
            set(&obj, "message", message.into())?;
        }
        Answer::Empty => {
            set(&obj, "kind", "empty".into())?;
            set(&obj, "ok", false.into())?;
        }
        Answer::TooLarge => {
            set(&obj, "kind", "too_large".into())?;
            set(&obj, "ok", false.into())?;
        }
    }
    Ok(obj.into())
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
            Answer::Invalid {
                line: 1,
                column: 9,
                message: "expected a property name in quotes"
            }
        );
    }

    #[test]
    fn empty_input_maps_to_the_empty_answer() {
        assert_eq!(answer_for(b"  "), Answer::Empty);
    }
}
