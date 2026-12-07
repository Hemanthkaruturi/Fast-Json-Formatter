//! Tree tools tests (spec 014). They go through the public functions only.
//! E1 to E5 in specs/014-tree-tools/evals.md.

use crate::{tree_first, tree_path, tree_reveal, tree_search, Tree, MAX_TREE_BYTES};

const SAMPLE: &[u8] = include_bytes!("../../tests/data/sample-10000-records.json");

fn search(bytes: &[u8], query: &str) -> Vec<usize> {
    tree_search(bytes, query).expect("valid input")
}

fn path(bytes: &[u8], index: usize) -> String {
    tree_path(bytes, index).expect("valid input")
}

// E1: keys and scalar text, plain text, any part, any case, document order.
#[test]
fn tree_tools_e1_search_rules() {
    let doc = r#"{"Name":"Ada Lake","x":[1,22,"lake"],"a.b":1,"é":"ÉCOLE"}"#.as_bytes();
    assert_eq!(search(doc, "lake"), [1, 5]);
    assert_eq!(search(doc, "LAKE"), [1, 5]);
    assert_eq!(search(doc, "name"), [1]);
    assert_eq!(search(doc, "22"), [4]);
    assert_eq!(search(doc, "a.b"), [6]);
    assert!(search(doc, "a?b").is_empty());
    assert_eq!(search(doc, "école"), [7]);
    assert!(search(doc, "ab").is_empty());
}

// E1: a container matches on its key only.
#[test]
fn tree_tools_e1_container_matches_on_key() {
    assert_eq!(search(br#"{"list":[1]}"#, "list"), [1]);
    assert!(search(br#"{"a":[1]}"#, "array").is_empty());
}

// E2: input with no tree gets the same answer as the tree for all four functions.
#[test]
fn tree_tools_e2_refusals() {
    let big = vec![b' '; MAX_TREE_BYTES + 1];
    for (bytes, expected) in [
        (&br#"{"a": 1,}"#[..], "invalid"),
        (&b"   "[..], "empty"),
        (&big[..], "not shown"),
    ] {
        let answers = [
            tree_search(bytes, "ab").err(),
            tree_reveal(bytes, 1).err(),
            tree_first(bytes, 10).err(),
            tree_path(bytes, 1).err(),
        ];
        for answer in answers {
            let kind = match answer {
                Some(Tree::Invalid { line, column, .. }) => {
                    assert_eq!((line, column), (1, 9));
                    "invalid"
                }
                Some(Tree::Empty) => "empty",
                Some(Tree::NotShown) => "not shown",
                other => panic!("expected a refusal, got {other:?}"),
            };
            assert_eq!(kind, expected);
        }
    }
}

// E3: the rows above a row, from the top, with each one's direct children.
#[test]
fn tree_tools_e3_reveal() {
    let doc = br#"{"a":{"b":[0,{"c":1}]}}"#;
    let reveal = tree_reveal(doc, 5).expect("valid input");
    assert_eq!(reveal.ancestors, [0, 1, 2, 4]);
    let parts: Vec<Vec<usize>> = reveal
        .parts
        .iter()
        .map(|rows| rows.iter().map(|row| row.index).collect())
        .collect();
    assert_eq!(parts, [vec![1], vec![2], vec![3, 4], vec![5]]);

    let top = tree_reveal(doc, 0).expect("valid input");
    assert!(top.ancestors.is_empty() && top.parts.is_empty());
    let unknown = tree_reveal(doc, 99).expect("valid input");
    assert!(unknown.ancestors.is_empty() && unknown.parts.is_empty());
}

// E4: the first rows in document order, and whether more exist.
#[test]
fn tree_tools_e4_first_rows() {
    let first = tree_first(SAMPLE, 5_000).expect("valid input");
    assert_eq!(first.rows.len(), 5_000);
    assert!(first.rows.iter().enumerate().all(|(i, row)| row.index == i));
    assert!(first.more);

    let small = tree_first(br#"{"a":[1,2]}"#, 5_000).expect("valid input");
    assert_eq!(small.rows.len(), 4);
    assert!(!small.more);

    let empty_list = tree_first(b"[]", 5_000).expect("valid input");
    assert_eq!(empty_list.rows.len(), 1);
    assert!(!empty_list.more);
}

// E5: path text: plain names with a dot, other keys quoted and escaped, list items by position.
#[test]
fn tree_tools_e5_path_text() {
    let doc = br#"{"users":[{"name":"x"},{"first name":"y","it's":1,"b\\c":2,"_9":3,"9a":4}]}"#;
    assert_eq!(path(doc, 0), "$");
    assert_eq!(path(doc, 1), "$.users");
    assert_eq!(path(doc, 3), "$.users[0].name");
    assert_eq!(path(doc, 4), "$.users[1]");
    assert_eq!(path(doc, 5), "$.users[1]['first name']");
    assert_eq!(path(doc, 6), r"$.users[1]['it\'s']");
    assert_eq!(path(doc, 7), r"$.users[1]['b\\c']");
    assert_eq!(path(doc, 8), "$.users[1]._9");
    assert_eq!(path(doc, 9), "$.users[1]['9a']");
    assert_eq!(path(doc, 99), "$");
}

// E5: a top-level list item, and a repeated key, which has the same path as the first.
#[test]
fn tree_tools_e5_list_items_and_repeats() {
    assert_eq!(path(b"[0, 1, 2]", 3), "$[2]");
    assert_eq!(path(b"[[0], [1, 2]]", 5), "$[1][1]");
    let repeated = br#"{"a": 1, "a": 2}"#;
    assert_eq!(path(repeated, 1), "$.a");
    assert_eq!(path(repeated, 2), "$.a");
}
