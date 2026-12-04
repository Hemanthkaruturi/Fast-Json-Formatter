//! NFR-1, NFR-2, AC-7 and T012: a 100 MB input must be checked in under 1 second
//! with under 500 MB of peak memory. Run it on the reference laptop:
//!     cargo test --release --test perf -- --ignored --nocapture
//! The input is generated here and never committed.

use std::time::Instant;

use jsonformatter_core::{format, minify, tree_part, validate, Formatted, Indent, Report, Tree};

const SIZE_TARGET_BYTES: usize = 100 * 1024 * 1024;
const TIME_TARGET_SECONDS: f64 = 1.0;
const MEMORY_TARGET_KB: u64 = 500 * 1024;

fn big_array() -> Vec<u8> {
    // A flat array of small numbers, filled to just under the size target.
    let mut text = Vec::with_capacity(SIZE_TARGET_BYTES + 16);
    text.push(b'[');
    while text.len() + 8 < SIZE_TARGET_BYTES {
        text.extend_from_slice(b"12345,");
    }
    text.extend_from_slice(b"0]");
    text
}

/// Peak resident memory in kilobytes, read from the operating system (Linux only).
fn peak_memory_kb() -> Option<u64> {
    let status = std::fs::read_to_string("/proc/self/status").ok()?;
    status
        .lines()
        .find(|l| l.starts_with("VmHWM:"))?
        .split_whitespace()
        .nth(1)?
        .parse()
        .ok()
}

#[test]
#[ignore = "timing test: run on the reference laptop with --release --ignored"]
fn hundred_megabytes_in_under_one_second_and_under_500_mb() {
    let input = big_array();
    let started = Instant::now();
    let report = validate(&input);
    let seconds = started.elapsed().as_secs_f64();

    assert!(
        matches!(report, Report::Valid { .. }),
        "expected valid, got {report:?}"
    );
    println!("checked {} bytes in {:.3} s", input.len(), seconds);
    assert!(
        seconds < TIME_TARGET_SECONDS,
        "took {seconds:.3} s, target is under {TIME_TARGET_SECONDS} s"
    );

    match peak_memory_kb() {
        Some(kb) => {
            println!(
                "peak memory {} MB (includes the test's own input)",
                kb / 1024
            );
            // The test holds the 100 MB input itself, so the check adds the core's share on top.
            assert!(
                kb < MEMORY_TARGET_KB + SIZE_TARGET_BYTES as u64 / 1024,
                "peak memory {} KB is over the target",
                kb
            );
        }
        None => println!("peak memory not measured: this system has no /proc/self/status"),
    }
}

// E12 (spec 003, AC-10 in the core): minifying a 100 MB input must finish in under 1 second.
// Run it on its own, because the memory figure is for the whole process:
//     cargo test --release --test perf minify_ -- --ignored --nocapture
#[test]
#[ignore = "timing test: run on the reference laptop with --release --ignored"]
fn minify_hundred_megabytes_in_under_one_second() {
    let input = big_array();
    let started = Instant::now();
    let minified = minify(&input);
    let seconds = started.elapsed().as_secs_f64();

    let Formatted::Output(text) = minified else {
        panic!("expected minified output");
    };
    println!(
        "minified {} bytes into {} bytes in {:.3} s",
        input.len(),
        text.len(),
        seconds
    );
    assert!(
        seconds < TIME_TARGET_SECONDS,
        "took {seconds:.3} s, target is under {TIME_TARGET_SECONDS} s"
    );
    if let Some(kb) = peak_memory_kb() {
        println!("peak memory {} MB (includes input and output)", kb / 1024);
        assert!(
            kb < MEMORY_TARGET_KB,
            "peak memory {} KB is over the 500 MB target",
            kb
        );
    }
}

// E19 (spec 002, AC-10 in the core): formatting a 100 MB input must also finish in under 1 second.
// Run it on its own, because the memory figure is for the whole process:
//     cargo test --release --test perf format_ -- --ignored --nocapture
#[test]
#[ignore = "timing test: run on the reference laptop with --release --ignored"]
fn format_hundred_megabytes_in_under_one_second() {
    let input = big_array();
    let started = Instant::now();
    let formatted = format(&input, Indent::TwoSpaces);
    let seconds = started.elapsed().as_secs_f64();

    let Formatted::Output(text) = formatted else {
        panic!("expected formatted output");
    };
    println!(
        "formatted {} bytes into {} bytes in {:.3} s",
        input.len(),
        text.len(),
        seconds
    );
    assert!(
        seconds < TIME_TARGET_SECONDS,
        "took {seconds:.3} s, target is under {TIME_TARGET_SECONDS} s"
    );
    if let Some(kb) = peak_memory_kb() {
        println!("peak memory {} MB (includes input and output)", kb / 1024);
        assert!(
            kb < MEMORY_TARGET_KB,
            "peak memory {} KB is over the 500 MB target",
            kb
        );
    }
}

// E23 (spec 004, NFR-1 as a guide): building the top-level row of a 5 MB file, and the children of
// its first row. Run it on its own:
//     cargo test --release --test perf tree_ -- --ignored --nocapture
#[test]
#[ignore = "timing test: run on the reference laptop with --release --ignored"]
fn tree_top_row_of_five_megabytes() {
    // A flat array of small numbers, filled to just under 5 MB.
    let mut input = b"[".to_vec();
    while input.len() + 8 < 5 * 1024 * 1024 {
        input.extend_from_slice(b"12345,");
    }
    input.extend_from_slice(b"0]");

    let started = Instant::now();
    let top = tree_part(&input, None);
    let top_seconds = started.elapsed().as_secs_f64();
    let started = Instant::now();
    let children = tree_part(&input, Some(0));
    let children_seconds = started.elapsed().as_secs_f64();

    let (Tree::Rows(top), Tree::Rows(children)) = (top, children) else {
        panic!("expected rows");
    };
    assert_eq!(top.len(), 1);
    println!(
        "top row of {} bytes in {:.3} s; its {} children in {:.3} s",
        input.len(),
        top_seconds,
        children.len(),
        children_seconds
    );
}
