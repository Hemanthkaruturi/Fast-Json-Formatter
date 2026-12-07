//! WebAssembly entry point for the page. Thin: it hands the bytes to the core and turns
//! the answer into a plain JavaScript object (plan §4).

use js_sys::{Array, Object, Reflect, Uint32Array, Uint8Array};
use jsonformatter_core::{
    format as core_format, minify as core_minify, tree_first, tree_part, tree_parts, tree_path,
    tree_reveal, tree_search, validate as core_validate, Formatted, Indent, RepeatedKey, Report,
    Row, RowKind, Tree,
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

/// The tree view's answer, in plain Rust before it becomes a JavaScript object.
#[derive(Debug, PartialEq)]
pub(crate) enum TreeAnswer {
    Rows(Vec<Row>),
    Refused(Refusal),
    NotShown,
}

pub(crate) fn tree_answer_for(bytes: &[u8], parent: Option<usize>) -> TreeAnswer {
    tree_answer(tree_part(bytes, parent))
}

fn tree_answer(tree: Tree) -> TreeAnswer {
    match tree {
        Tree::Rows(rows) => TreeAnswer::Rows(rows),
        Tree::Invalid {
            line,
            column,
            message,
        } => TreeAnswer::Refused(Refusal::Invalid {
            line,
            column,
            message,
        }),
        Tree::Empty => TreeAnswer::Refused(Refusal::Empty),
        Tree::NotShown => TreeAnswer::NotShown,
    }
}

/// Builds part of the tree. With no `parent`, `rows` holds the top-level row; with a `parent` index,
/// it holds that row's direct children. For valid input of up to 5 MB, `kind` is "tree" and `ok` is
/// true. Larger valid input gets `kind` "tree_not_shown". Any other input gets the same refusal
/// objects as `validate`.
#[wasm_bindgen]
pub fn tree_json(bytes: &[u8], parent: Option<u32>) -> Result<JsValue, JsValue> {
    let obj = Object::new();
    match tree_answer_for(bytes, parent.map(|index| index as usize)) {
        TreeAnswer::Rows(rows) => {
            set(&obj, "kind", "tree".into())?;
            set(&obj, "ok", true.into())?;
            let list = Array::new();
            for row in &rows {
                let item: JsValue = row_object(row)?.into();
                list.push(&item);
            }
            set(&obj, "rows", list.into())?;
        }
        no_tree => set_no_tree(&obj, no_tree)?,
    }
    Ok(obj.into())
}

/// Writes the answer for input that has no tree: the validator's refusal, or "tree_not_shown".
fn set_no_tree(obj: &Object, answer: TreeAnswer) -> Result<(), JsValue> {
    match answer {
        TreeAnswer::Refused(refusal) => set_refusal(obj, refusal),
        // Rows never reach here; both callers write rows themselves.
        TreeAnswer::NotShown | TreeAnswer::Rows(_) => {
            set(obj, "kind", "tree_not_shown".into())?;
            set(obj, "ok", false.into())
        }
    }
}

/// The direct children of each row in `parents`, from one read of the input (spec 009 FR-11).
/// For valid input of up to 5 MB, `kind` is "tree", `ok` is true and `parts[i]` holds the children
/// of `parents[i]`. Other input gets the same objects as `tree_json`.
#[wasm_bindgen]
pub fn tree_children_json(bytes: &[u8], parents: Vec<u32>) -> Result<JsValue, JsValue> {
    let parents: Vec<usize> = parents.into_iter().map(|index| index as usize).collect();
    let obj = Object::new();
    match tree_parts(bytes, &parents) {
        Ok(parts) => {
            set(&obj, "kind", "tree".into())?;
            set(&obj, "ok", true.into())?;
            let list = Array::new();
            for rows in &parts {
                let part = Array::new();
                for row in rows {
                    part.push(&row_object(row)?.into());
                }
                list.push(&part);
            }
            set(&obj, "parts", list.into())?;
        }
        Err(no_tree) => set_no_tree(&obj, tree_answer(no_tree))?,
    }
    Ok(obj.into())
}

/// Rows whose key or value contains `query` (spec 014 FR-4): `matches` holds their indexes in
/// document order. Refusals are the same objects as `tree_json`.
#[wasm_bindgen]
pub fn tree_search_json(bytes: &[u8], query: &str) -> Result<JsValue, JsValue> {
    tool_object(tree_search(bytes, query), |obj, matches| {
        let indexes: Vec<u32> = matches.into_iter().map(|index| index as u32).collect();
        set(obj, "matches", Uint32Array::from(&indexes[..]).into())
    })
}

/// The rows above row `index` in `ancestors`, from the top, and in `parts[i]` the children of
/// `ancestors[i]` (spec 014 FR-7). Refusals are the same objects as `tree_json`.
#[wasm_bindgen]
pub fn tree_reveal_json(bytes: &[u8], index: u32) -> Result<JsValue, JsValue> {
    tool_object(tree_reveal(bytes, index as usize), |obj, reveal| {
        let ancestors = Array::new();
        for parent in reveal.ancestors {
            ancestors.push(&(parent as f64).into());
        }
        set(obj, "ancestors", ancestors.into())?;
        let parts = Array::new();
        for rows in &reveal.parts {
            parts.push(&rows_array(rows)?.into());
        }
        set(obj, "parts", parts.into())
    })
}

/// The first `limit` rows of the fully opened document in `rows`, and `more` when there are
/// others (spec 014 FR-2). Refusals are the same objects as `tree_json`.
#[wasm_bindgen]
pub fn tree_first_json(bytes: &[u8], limit: u32) -> Result<JsValue, JsValue> {
    tool_object(tree_first(bytes, limit as usize), |obj, first| {
        set(obj, "rows", rows_array(&first.rows)?.into())?;
        set(obj, "more", first.more.into())
    })
}

/// The path of row `index`, such as `$.users[3].name`, in `path` (spec 014 FR-10). Refusals are
/// the same objects as `tree_json`.
#[wasm_bindgen]
pub fn tree_path_json(bytes: &[u8], index: u32) -> Result<JsValue, JsValue> {
    tool_object(tree_path(bytes, index as usize), |obj, path| {
        set(obj, "path", path.as_str().into())
    })
}

/// `kind` "tree" and `ok` true plus what `fill` writes, or the tree's refusal.
fn tool_object<T>(
    answer: Result<T, Tree>,
    fill: impl FnOnce(&Object, T) -> Result<(), JsValue>,
) -> Result<JsValue, JsValue> {
    let obj = Object::new();
    match answer {
        Ok(value) => {
            set(&obj, "kind", "tree".into())?;
            set(&obj, "ok", true.into())?;
            fill(&obj, value)?;
        }
        Err(no_tree) => set_no_tree(&obj, tree_answer(no_tree))?,
    }
    Ok(obj.into())
}

fn rows_array(rows: &[Row]) -> Result<Array, JsValue> {
    let list = Array::new();
    for row in rows {
        list.push(&row_object(row)?.into());
    }
    Ok(list)
}

fn row_object(row: &Row) -> Result<Object, JsValue> {
    let item = Object::new();
    set(&item, "index", (row.index as f64).into())?;
    set(&item, "depth", (row.depth as f64).into())?;
    let key = row.key.as_deref().map_or(JsValue::NULL, JsValue::from_str);
    set(&item, "key", key)?;
    set(&item, "repeated", row.repeated.into())?;
    set(&item, "type", type_name(row.kind).into())?;
    set(&item, "count", (row.count as f64).into())?;
    set(&item, "text", row.text.as_str().into())?;
    set(&item, "end", (row.end as f64).into())?;
    Ok(item)
}

fn type_name(kind: RowKind) -> &'static str {
    match kind {
        RowKind::Object => "object",
        RowKind::Array => "array",
        RowKind::String => "string",
        RowKind::Number => "number",
        RowKind::Literal => "literal",
    }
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
    use jsonformatter_core::MAX_TREE_BYTES;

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

    // E10: the tree answers with rows for valid input, the validator's refusal for invalid input,
    // and NotShown for input over 5 MB.
    #[test]
    fn e10_tree_answer_gives_the_top_row_then_its_children() {
        match tree_answer_for(b"[1, 2]", None) {
            TreeAnswer::Rows(rows) => assert_eq!(rows.len(), 1),
            other => panic!("expected rows, got {other:?}"),
        }
        match tree_answer_for(b"[1, 2]", Some(0)) {
            TreeAnswer::Rows(rows) => assert_eq!(rows.len(), 2),
            other => panic!("expected rows, got {other:?}"),
        }
    }

    #[test]
    fn e10_tree_answer_refuses_invalid_input_like_validate() {
        assert_eq!(
            tree_answer_for(br#"{"a": 1,}"#, None),
            TreeAnswer::Refused(Refusal::Invalid {
                line: 1,
                column: 9,
                message: "expected a property name in quotes"
            })
        );
    }

    #[test]
    fn e10_tree_answer_is_not_shown_over_five_megabytes() {
        let big = vec![b' '; MAX_TREE_BYTES + 1];
        assert_eq!(tree_answer_for(&big, None), TreeAnswer::NotShown);
    }

    // Spec 014 E6: the tree tools refuse input exactly as the tree does, so the page shows the same
    // message whichever call it made.
    #[test]
    fn tree_tools_e6_refusals_match_the_tree() {
        let big = vec![b' '; MAX_TREE_BYTES + 1];
        for bytes in [&br#"{"a": 1,}"#[..], &b"  "[..], &big[..]] {
            let expected = tree_answer_for(bytes, None);
            let refusals = [
                tree_search(bytes, "ab").err(),
                tree_reveal(bytes, 1).err(),
                tree_first(bytes, 10).err(),
                tree_path(bytes, 1).err(),
            ];
            for refusal in refusals {
                assert_eq!(tree_answer(refusal.expect("a refusal")), expected);
            }
        }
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
