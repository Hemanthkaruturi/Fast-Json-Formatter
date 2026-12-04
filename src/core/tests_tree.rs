//! Tree tests (spec 004). They go through the public `tree` function.
//! E1 to E9 in specs/004-tree-view/evals.md.

use crate::{tree, tree_part, tree_parts, Row, RowKind, Tree, MAX_TREE_BYTES};

fn rows_of(bytes: &[u8]) -> Vec<Row> {
    match tree(bytes) {
        Tree::Rows(rows) => rows,
        other => panic!("expected rows, got {other:?}"),
    }
}

// E1: rows for a small object, with depths, counts and subtree ends.
#[test]
fn tree_e1_rows_for_a_small_object() {
    let rows = rows_of(br#"{"name": "Ada", "tags": ["x", "y"]}"#);
    assert_eq!(rows.len(), 5);

    assert_eq!(rows[0].kind, RowKind::Object);
    assert_eq!((rows[0].depth, rows[0].count, rows[0].end), (0, 2, 5));

    assert_eq!(rows[1].key.as_deref(), Some("name"));
    assert_eq!(rows[1].kind, RowKind::String);
    assert_eq!(rows[1].text, r#""Ada""#);
    assert_eq!((rows[1].depth, rows[1].end), (1, 2));

    assert_eq!(rows[2].key.as_deref(), Some("tags"));
    assert_eq!(rows[2].kind, RowKind::Array);
    assert_eq!((rows[2].depth, rows[2].count, rows[2].end), (1, 2, 5));

    assert_eq!(rows[3].text, r#""x""#);
    assert_eq!(rows[3].depth, 2);
    assert_eq!(rows[4].text, r#""y""#);
    assert_eq!(rows[4].depth, 2);
}

// E2: rows for a list have no keys, and each item is a row.
#[test]
fn tree_e2_rows_for_a_list() {
    let rows = rows_of(b"[10, 20, 30]");
    assert_eq!(rows.len(), 4);
    assert_eq!(rows[0].kind, RowKind::Array);
    assert_eq!((rows[0].count, rows[0].end), (3, 4));
    let texts: Vec<&str> = rows[1..].iter().map(|r| r.text.as_str()).collect();
    assert_eq!(texts, ["10", "20", "30"]);
    assert!(rows[1..].iter().all(|r| r.key.is_none() && r.depth == 1));
}

// E3: empty containers have no items, and end right after themselves.
#[test]
fn tree_e3_empty_containers() {
    let rows = rows_of(br#"{"a": {}, "b": []}"#);
    assert_eq!(rows.len(), 3);
    assert_eq!((rows[0].count, rows[0].end), (2, 3));
    assert_eq!(
        (rows[1].kind, rows[1].count, rows[1].end),
        (RowKind::Object, 0, 2)
    );
    assert_eq!(
        (rows[2].kind, rows[2].count, rows[2].end),
        (RowKind::Array, 0, 3)
    );
}

// E4: the later of two equal keys is marked as a repeat.
#[test]
fn tree_e4_repeated_key_is_marked() {
    let rows = rows_of(br#"{"id": 1, "id": 2}"#);
    assert!(!rows[1].repeated);
    assert!(rows[2].repeated);
    assert_eq!(rows[1].text, "1");
    assert_eq!(rows[2].text, "2");
}

// E5: number text is kept as written.
#[test]
fn tree_e5_number_text_is_kept() {
    let rows = rows_of(b"[1.0, 1e3]");
    assert_eq!(rows[1].kind, RowKind::Number);
    assert_eq!(rows[1].text, "1.0");
    assert_eq!(rows[2].text, "1e3");
}

// E6: a key with an escape is shown decoded, as the validator reads it.
#[test]
fn tree_e6_escaped_key_is_decoded() {
    let rows = rows_of(br#"{"ab": 1}"#);
    assert_eq!(rows[1].key.as_deref(), Some("ab"));
    assert_eq!(rows[1].text, "1");
}

// E7: a top-level scalar is one row, with its quotes kept.
#[test]
fn tree_e7_top_level_scalar_is_one_row() {
    let rows = rows_of(br#""hello""#);
    assert_eq!(rows.len(), 1);
    assert_eq!(rows[0].kind, RowKind::String);
    assert_eq!(rows[0].text, r#""hello""#);
    assert_eq!((rows[0].depth, rows[0].end), (0, 1));
}

// E8: input over 5 MB is not scanned. Not JSON, so a scan would answer Invalid instead.
#[test]
fn tree_e8_over_five_megabytes_is_not_shown() {
    let input = vec![b'x'; MAX_TREE_BYTES + 1];
    assert!(matches!(tree(&input), Tree::NotShown));
}

// E10: the page asks for the top-level row first, then for the children of a row it opens.
#[test]
fn tree_e10_top_row_then_children() {
    let input = br#"{"name": "Ada", "tags": ["x", "y"]}"#;
    let top = match tree_part(input, None) {
        Tree::Rows(rows) => rows,
        other => panic!("expected rows, got {other:?}"),
    };
    assert_eq!(top.len(), 1);
    assert_eq!((top[0].index, top[0].end), (0, 5));

    let children = |parent| match tree_part(input, Some(parent)) {
        Tree::Rows(rows) => rows.iter().map(|row| row.index).collect::<Vec<usize>>(),
        other => panic!("expected rows, got {other:?}"),
    };
    assert_eq!(children(0), [1, 2]);
    assert_eq!(children(2), [3, 4]);
    assert_eq!(children(1), Vec::<usize>::new());
    assert_eq!(children(99), Vec::<usize>::new());
}

// E9: invalid input gives the validator's line, column and message.
#[test]
fn tree_e9_invalid_input_gives_the_validators_error() {
    assert_eq!(
        tree(br#"{"a": 1,}"#),
        Tree::Invalid {
            line: 1,
            column: 9,
            message: "expected a property name in quotes",
        }
    );
}

fn texts(rows: &[Row]) -> Vec<&str> {
    rows.iter().map(|row| row.text.as_str()).collect()
}

// Spec 009 E1: the children of several rows from one scan, in the order asked; unknown gives none.
#[test]
fn tree_parts_e1_children_of_several_rows() {
    let parts = match tree_parts(br#"[{"a":[1]},{"b":2},3]"#, &[1, 0, 99, 2]) {
        Ok(parts) => parts,
        Err(other) => panic!("expected parts, got {other:?}"),
    };
    assert_eq!(parts.len(), 4);
    assert_eq!(parts[0].len(), 1);
    assert_eq!(parts[0][0].key.as_deref(), Some("a"));
    assert_eq!(parts[1].len(), 3);
    assert_eq!(
        parts[1].iter().map(|row| row.kind).collect::<Vec<_>>(),
        [RowKind::Object, RowKind::Object, RowKind::Number]
    );
    assert!(parts[2].is_empty());
    assert_eq!(texts(&parts[3]), ["1"]);
}

// Spec 009 E2: input with no tree gets the same answer as `tree_part`.
#[test]
fn tree_parts_e2_refusals_match_tree_part() {
    for input in [&b"{\"a\":1,}"[..], b"  ", &vec![b' '; MAX_TREE_BYTES + 1]] {
        assert_eq!(tree_parts(input, &[0]), Err(tree_part(input, Some(0))));
    }
    assert!(matches!(
        tree_parts(b"{\"a\":1,}", &[0]),
        Err(Tree::Invalid {
            line: 1,
            column: 8,
            ..
        })
    ));
}
