//! One-pass scanner. It checks the JSON grammar, counts top-level items and finds repeated keys.
//!
//! It works on bytes and keeps no tree of values, so memory stays small (plan §1).
//! It is iterative, not recursive, so deeply nested input cannot overflow the stack.

use std::collections::HashMap;

use crate::report::RepeatedKey;

/// Facts collected from a valid input. `output` is empty unless the scan was asked to write one.
pub(crate) struct Summary {
    pub top_level_items: usize,
    pub repeated_keys: Vec<RepeatedKey>,
    pub output: Vec<u8>,
    pub rows: Vec<Row>,
}

/// The kind of a value in the tree view.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RowKind {
    Object,
    Array,
    String,
    Number,
    /// `true`, `false` or `null`.
    Literal,
}

/// One value, in document order, for the tree view (spec 004). A container's row comes before
/// its items; `end` is the index of the first row after the container's items.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Row {
    /// Position of this row in document order; the top-level value is 0.
    pub index: usize,
    /// 0 for the top-level value; each nesting level adds 1.
    pub depth: usize,
    /// The key with escapes decoded; `None` for array items and the top-level value.
    pub key: Option<String>,
    /// True for a later entry of a key that already appeared in the same object.
    pub repeated: bool,
    pub kind: RowKind,
    /// Items in an array, keys in an object; 0 for scalars.
    pub count: usize,
    /// A scalar's text exactly as written; empty for containers.
    pub text: String,
    /// Index of the first row after this row's items; `index + 1` for a scalar.
    pub end: usize,
}

/// The first problem found, with its position.
#[derive(Debug)]
pub(crate) struct Failure {
    pub line: usize,
    pub column: usize,
    pub message: &'static str,
}

type Res<T> = Result<T, Failure>;

/// JSON's own whitespace: space, tab, line feed, carriage return.
pub(crate) fn is_json_space(b: u8) -> bool {
    matches!(b, b' ' | b'\t' | b'\n' | b'\r')
}

/// What the scan writes besides the check.
#[derive(Clone, Copy, PartialEq, Eq)]
pub(crate) enum Output {
    /// Check only; nothing is written.
    None,
    /// Every token, one per line, indented by one unit (e.g. two spaces) per level.
    Indented(&'static [u8]),
    /// Every token, with no whitespace outside strings (RFC-0003 §4).
    Minified,
    /// One row per value, for the tree view (spec 004). No text is written.
    Rows,
}

/// Checks `bytes`. `invalid_at` is the index of the first byte that is not valid UTF-8, if any.
/// With an output other than `None`, the same pass also writes the input back with new
/// whitespace. Tokens are copied as they are, so values and key order do not change.
pub(crate) fn scan(
    bytes: &[u8],
    invalid_at: Option<usize>,
    output: Output,
) -> Result<Summary, Failure> {
    let mut s = Scanner {
        bytes,
        pos: 0,
        line: 1,
        line_start: 0,
        invalid_at,
        stack: Vec::new(),
        repeated: Vec::new(),
        root_items: 0,
        rows: Vec::new(),
        pending_key: None,
        output,
        // Reserved once, so the output does not grow and copy itself many times over. Typical
        // indented output is about twice the input, so one reservation of that size covers it.
        out: match output {
            Output::None | Output::Rows => Vec::new(),
            // Minified output is never longer than the input, so the input size is enough.
            Output::Minified => Vec::with_capacity(bytes.len()),
            Output::Indented(_) => Vec::with_capacity(bytes.len() * 2),
        },
    };
    s.run()?;
    Ok(Summary {
        top_level_items: s.root_items,
        repeated_keys: s.repeated,
        output: s.out,
        rows: s.rows,
    })
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum Kind {
    Array,
    Object,
}

/// One open array or object.
struct Frame {
    kind: Kind,
    /// Index of this container's row; only meaningful when rows are collected.
    row: usize,
    /// Elements in an array, key-value pairs in an object.
    count: usize,
    /// Key hashes seen in this object, each with the exact key bytes to rule out collisions.
    keys: HashMap<u64, Vec<Box<[u8]>>>,
}

#[derive(Clone, Copy)]
enum Expect {
    /// A value must start here.
    Value,
    /// An object key must start here.
    Key,
    /// A value just ended; a comma, a closing bracket or the end is expected.
    AfterValue,
}

struct Scanner<'a> {
    bytes: &'a [u8],
    pos: usize,
    line: usize,
    /// Byte index where the current line starts. The column is counted from it only on an error.
    line_start: usize,
    invalid_at: Option<usize>,
    stack: Vec<Frame>,
    repeated: Vec<RepeatedKey>,
    root_items: usize,
    rows: Vec<Row>,
    /// The key read just before the value it names, with its repeat flag (rows only).
    pending_key: Option<(String, bool)>,
    output: Output,
    out: Vec<u8>,
}

impl Scanner<'_> {
    fn run(&mut self) -> Res<()> {
        let mut expect = Expect::Value;
        loop {
            expect = match expect {
                Expect::Value => self.value()?,
                Expect::Key => self.key()?,
                Expect::AfterValue => match self.after_value()? {
                    Some(next) => next,
                    None => return Ok(()),
                },
            };
        }
    }

    fn value(&mut self) -> Res<Expect> {
        self.skip_ws()?;
        let Some(c) = self.peek()? else {
            return self.fail("unexpected end of input");
        };
        match c {
            b'{' => {
                self.advance();
                let row = self.open_row(RowKind::Object);
                self.stack.push(Frame::new(Kind::Object, row));
                self.skip_ws()?;
                if self.peek()? == Some(b'}') {
                    self.advance();
                    self.emit(b"{}");
                    self.close();
                    Ok(Expect::AfterValue)
                } else {
                    self.emit(b"{");
                    self.emit_break();
                    Ok(Expect::Key)
                }
            }
            b'[' => {
                self.advance();
                let row = self.open_row(RowKind::Array);
                self.stack.push(Frame::new(Kind::Array, row));
                self.skip_ws()?;
                if self.peek()? == Some(b']') {
                    self.advance();
                    self.emit(b"[]");
                    self.close();
                    Ok(Expect::AfterValue)
                } else {
                    self.emit(b"[");
                    self.emit_break();
                    Ok(Expect::Value)
                }
            }
            b'"' => {
                let start = self.pos;
                self.string(None)?;
                self.scalar(RowKind::String, start);
                Ok(Expect::AfterValue)
            }
            b'-' | b'0'..=b'9' => {
                let start = self.pos;
                self.number()?;
                self.scalar(RowKind::Number, start);
                Ok(Expect::AfterValue)
            }
            b't' => {
                let start = self.pos;
                self.literal(b"true")?;
                self.scalar(RowKind::Literal, start);
                Ok(Expect::AfterValue)
            }
            b'f' => {
                let start = self.pos;
                self.literal(b"false")?;
                self.scalar(RowKind::Literal, start);
                Ok(Expect::AfterValue)
            }
            b'n' => {
                let start = self.pos;
                self.literal(b"null")?;
                self.scalar(RowKind::Literal, start);
                Ok(Expect::AfterValue)
            }
            _ => self.fail("expected a value"),
        }
    }

    fn key(&mut self) -> Res<Expect> {
        self.skip_ws()?;
        match self.peek()? {
            None => return self.fail("unexpected end of input"),
            Some(b'"') => {}
            Some(_) => return self.fail("expected a property name in quotes"),
        }
        let line = self.line;
        let mut key = Vec::new();
        let start = self.pos;
        self.string(Some(&mut key))?;
        self.emit_from(start);
        let name = self
            .collects_rows()
            .then(|| String::from_utf8_lossy(&key).into_owned());
        let repeated = self.note_key(key, line);
        if let Some(name) = name {
            self.pending_key = Some((name, repeated));
        }
        self.skip_ws()?;
        match self.peek()? {
            None => self.fail("unexpected end of input"),
            Some(b':') => {
                self.advance();
                self.emit_colon();
                Ok(Expect::Value)
            }
            Some(_) => self.fail("expected a colon after a property name"),
        }
    }

    /// Returns the next state, or `None` when the whole input is done.
    fn after_value(&mut self) -> Res<Option<Expect>> {
        self.skip_ws()?;
        let Some(parent) = self.stack.last().map(|f| f.kind) else {
            return match self.peek()? {
                None => Ok(None),
                Some(_) => self.fail("unexpected character after the JSON value"),
            };
        };
        let is_object = parent == Kind::Object;
        match self.peek()? {
            None => self.fail("unexpected end of input"),
            Some(b',') => {
                self.advance();
                self.emit(b",");
                self.emit_break();
                Ok(Some(if is_object {
                    Expect::Key
                } else {
                    Expect::Value
                }))
            }
            Some(b'}') if is_object => {
                self.advance();
                self.close();
                self.emit_break();
                self.emit(b"}");
                Ok(Some(Expect::AfterValue))
            }
            Some(b']') if !is_object => {
                self.advance();
                self.close();
                self.emit_break();
                self.emit(b"]");
                Ok(Some(Expect::AfterValue))
            }
            Some(_) if is_object => self.fail("expected a comma or a closing brace"),
            Some(_) => self.fail("expected a comma or a closing bracket"),
        }
    }

    /// Scans a string. Its decoded bytes go into `out` when given (only object keys need them).
    fn string(&mut self, mut out: Option<&mut Vec<u8>>) -> Res<()> {
        self.advance(); // opening quote, checked by the caller
        loop {
            match self.peek()? {
                None => return self.fail("unexpected end of input inside a string"),
                Some(b'"') => {
                    self.advance();
                    return Ok(());
                }
                Some(b'\\') => {
                    self.advance();
                    let ch = self.escape()?;
                    if let Some(buf) = out.as_deref_mut() {
                        let mut tmp = [0u8; 4];
                        buf.extend_from_slice(ch.encode_utf8(&mut tmp).as_bytes());
                    }
                }
                Some(b) if b < 0x20 => {
                    return self.fail("control character inside a string");
                }
                Some(b) => {
                    if let Some(buf) = out.as_deref_mut() {
                        buf.push(b);
                    }
                    self.advance();
                }
            }
        }
    }

    /// Reads the part of an escape after the backslash and returns the character it stands for.
    fn escape(&mut self) -> Res<char> {
        let Some(c) = self.peek()? else {
            return self.fail("unexpected end of input inside a string");
        };
        let simple = match c {
            b'"' => Some('"'),
            b'\\' => Some('\\'),
            b'/' => Some('/'),
            b'b' => Some('\u{8}'),
            b'f' => Some('\u{c}'),
            b'n' => Some('\n'),
            b'r' => Some('\r'),
            b't' => Some('\t'),
            _ => None,
        };
        if let Some(ch) = simple {
            self.advance();
            return Ok(ch);
        }
        if c != b'u' {
            return self.fail("invalid escape inside a string");
        }
        self.advance();
        let high = self.hex4()?;
        if (0xD800..0xDC00).contains(&high)
            && self.bytes_at(self.pos) == Some(b'\\')
            && self.bytes_at(self.pos + 1) == Some(b'u')
        {
            let save = self.pos;
            self.advance();
            self.advance();
            let low = self.hex4()?;
            if (0xDC00..0xE000).contains(&low) {
                let code = 0x10000 + ((high - 0xD800) << 10) + (low - 0xDC00);
                return Ok(char::from_u32(code).unwrap_or('\u{FFFD}'));
            }
            // Not a low surrogate: rewind and let the next escape be read normally.
            self.pos = save;
            return Ok('\u{FFFD}');
        }
        Ok(char::from_u32(high).unwrap_or('\u{FFFD}'))
    }

    fn hex4(&mut self) -> Res<u32> {
        let mut value = 0u32;
        for _ in 0..4 {
            match self.peek()? {
                Some(c) if c.is_ascii_hexdigit() => {
                    value = value * 16 + (c as char).to_digit(16).unwrap_or(0);
                    self.advance();
                }
                _ => return self.fail("invalid \\u escape inside a string"),
            }
        }
        Ok(value)
    }

    fn number(&mut self) -> Res<()> {
        if self.peek()? == Some(b'-') {
            self.advance();
        }
        match self.peek()? {
            Some(b'0') => self.advance(),
            Some(b'1'..=b'9') => {
                self.digits()?;
            }
            _ => return self.fail("invalid number"),
        }
        if self.peek()? == Some(b'.') {
            self.advance();
            if self.digits()? == 0 {
                return self.fail("invalid number");
            }
        }
        if matches!(self.peek()?, Some(b'e' | b'E')) {
            self.advance();
            if matches!(self.peek()?, Some(b'+' | b'-')) {
                self.advance();
            }
            if self.digits()? == 0 {
                return self.fail("invalid number");
            }
        }
        Ok(())
    }

    /// Skips decimal digits and returns how many there were.
    /// A digit is ASCII, so a run of digits never contains the invalid UTF-8 byte. The run ends
    /// before that byte, and the next `peek` reports it.
    fn digits(&mut self) -> Res<usize> {
        let start = self.pos;
        let run = self.bytes[start..]
            .iter()
            .take_while(|b| b.is_ascii_digit())
            .count();
        self.pos += run;
        Ok(run)
    }

    fn literal(&mut self, word: &[u8]) -> Res<()> {
        for &expected in word {
            match self.peek()? {
                Some(c) if c == expected => self.advance(),
                None => return self.fail("unexpected end of input"),
                Some(_) => return self.fail("invalid literal"),
            }
        }
        Ok(())
    }

    /// Newlines can only appear between tokens (a raw line break inside a string is an error),
    /// so the line count is kept here and nowhere else.
    fn skip_ws(&mut self) -> Res<()> {
        while let Some(b) = self.peek()? {
            if !is_json_space(b) {
                break;
            }
            if b == b'\n' {
                self.line += 1;
                self.line_start = self.pos + 1;
            }
            self.advance();
        }
        Ok(())
    }

    /// The byte at `pos`, or `None` at the end. Never reports the invalid byte; use `peek` for that.
    fn bytes_at(&self, pos: usize) -> Option<u8> {
        self.bytes.get(pos).copied()
    }

    /// The current byte, or `None` at the end. Stops with a UTF-8 error at the first invalid byte.
    fn peek(&self) -> Res<Option<u8>> {
        if self.invalid_at == Some(self.pos) {
            return self.fail("not valid UTF-8 text");
        }
        Ok(self.bytes_at(self.pos))
    }

    /// Moves past the current byte. Callers only call this after `peek` returned a byte.
    fn advance(&mut self) {
        self.pos += 1;
    }

    /// The column of the current position: characters since the line start, counted from 1.
    /// Continuation bytes of a multi-byte character do not count. Only computed on an error,
    /// so the common path does no per-byte work.
    fn column_at_pos(&self) -> usize {
        let start = self.line_start.min(self.pos);
        1 + self.bytes[start..self.pos]
            .iter()
            .filter(|&&b| b & 0xC0 != 0x80)
            .count()
    }

    /// Writes `text` to the output, when the output is wanted.
    fn emit(&mut self, text: &[u8]) {
        if self.writes_text() {
            self.out.extend_from_slice(text);
        }
    }

    /// The separator after an object key: a space only when the output is indented.
    fn emit_colon(&mut self) {
        match self.output {
            Output::None | Output::Rows => {}
            Output::Indented(_) => self.out.extend_from_slice(b": "),
            Output::Minified => self.out.push(b':'),
        }
    }

    /// Copies the input from `start` up to the current position: one whole token.
    fn emit_from(&mut self, start: usize) {
        if self.writes_text() {
            self.out.extend_from_slice(&self.bytes[start..self.pos]);
        }
    }

    /// A line feed, then one indent step for each open array or object.
    fn emit_break(&mut self) {
        if let Output::Indented(unit) = self.output {
            self.out.push(b'\n');
            for _ in 0..self.stack.len() {
                self.out.extend_from_slice(unit);
            }
        }
    }

    fn fail<T>(&self, message: &'static str) -> Res<T> {
        Err(Failure {
            line: self.line,
            column: self.column_at_pos(),
            message,
        })
    }

    fn writes_text(&self) -> bool {
        matches!(self.output, Output::Indented(_) | Output::Minified)
    }

    fn collects_rows(&self) -> bool {
        self.output == Output::Rows
    }

    /// Starts the row of a container and returns its index (0 when rows are not collected).
    fn open_row(&mut self, kind: RowKind) -> usize {
        if !self.collects_rows() {
            return 0;
        }
        self.push_row(kind, String::new())
    }

    /// Records one scalar, copying its text as written, then counts it in its parent.
    fn scalar(&mut self, kind: RowKind, start: usize) {
        self.emit_from(start);
        if self.collects_rows() {
            let text = String::from_utf8_lossy(&self.bytes[start..self.pos]).into_owned();
            let index = self.push_row(kind, text);
            self.rows[index].end = index + 1;
        }
        self.value_done();
    }

    fn push_row(&mut self, kind: RowKind, text: String) -> usize {
        let (key, repeated) = match self.pending_key.take() {
            Some((name, repeated)) => (Some(name), repeated),
            None => (None, false),
        };
        self.rows.push(Row {
            index: self.rows.len(),
            depth: self.stack.len(),
            key,
            repeated,
            kind,
            count: 0,
            text,
            end: 0,
        });
        self.rows.len() - 1
    }

    /// A value (scalar or closed container) finished inside its parent, or at the top level.
    fn value_done(&mut self) {
        match self.stack.last_mut() {
            Some(parent) => parent.count += 1,
            None => self.root_items = 1,
        }
    }

    /// An array or object closed.
    fn close(&mut self) {
        if let Some(frame) = self.stack.pop() {
            if self.collects_rows() {
                let end = self.rows.len();
                let row = &mut self.rows[frame.row];
                row.count = frame.count;
                row.end = end;
            }
            match self.stack.last_mut() {
                Some(parent) => parent.count += 1,
                None => self.root_items = frame.count,
            }
        }
    }

    /// Records a key in the innermost object; reports it if the object already had it.
    fn note_key(&mut self, key: Vec<u8>, line: usize) -> bool {
        let Some(frame) = self.stack.last_mut() else {
            return false;
        };
        debug_assert!(frame.kind == Kind::Object);
        let seen = frame.keys.entry(fnv1a(&key)).or_default();
        if seen.iter().any(|known| **known == *key) {
            self.repeated.push(RepeatedKey {
                key: String::from_utf8_lossy(&key).into_owned(),
                line,
            });
            true
        } else {
            seen.push(key.into_boxed_slice());
            false
        }
    }
}

impl Frame {
    fn new(kind: Kind, row: usize) -> Self {
        Frame {
            kind,
            row,
            count: 0,
            keys: HashMap::new(),
        }
    }
}

/// 64-bit FNV-1a hash of a key's bytes.
fn fnv1a(bytes: &[u8]) -> u64 {
    let mut hash: u64 = 0xcbf2_9ce4_8422_2325;
    for &b in bytes {
        hash ^= u64::from(b);
        hash = hash.wrapping_mul(0x0000_0100_0000_01b3);
    }
    hash
}
