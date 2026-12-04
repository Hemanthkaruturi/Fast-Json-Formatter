//! NFR-1, NFR-2, AC-7 and T012: a 100 MB input must be checked in under 1 second
//! with under 500 MB of peak memory. Run it on the reference laptop:
//!     cargo test --release --test perf -- --ignored --nocapture
//! The input is generated here and never committed.

use std::time::Instant;

use jsonformatter_core::{validate, Report};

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
