# Node.js Data-Heavy: From Bits & Bytes to Generators and Streams

> A collection of studies, hands-on experiments, and curated references on handling **data-heavy** workloads in Node.js — connecting low-level fundamentals (**Bits, Bytes, Encoding, and Buffers**) with **Async Generators** and **Node.js Streams**.

This repository gathers test scripts and key takeaways from documentation and talks to serve as the foundation for video content on efficient data processing in Node.js.

---

## Table of Contents

- [Why This Repository Exists](#why-this-repository-exists)
- [Key Concepts](#key-concepts)
  - [1. Bits, Bytes, Encoding, and `Buffer`](#1-bits-bytes-encoding-and-buffer)
  - [2. Synchronous vs. Asynchronous Flow & Call Stack](#2-synchronous-vs-asynchronous-flow--call-stack)
  - [3. Generators & `Readable.from` with `for await...of`](#3-generators--readablefrom-with-for-awaitof)
  - [4. Streams, `highWaterMark`, and Backpressure](#4-streams-highwatermark-and-backpressure)
  - [5. Common Pitfalls: `.pause()`, `.pipe()` vs. `pipeline()`](#5-common-pitfalls-pause-pipe-vs-pipeline)
- [Repository Structure](#repository-structure)
- [Running the Experiments](#running-the-experiments)
- [References & Curation](#references--curation)

---

## Why This Repository Exists

Handling large volumes of data in Node.js goes far beyond "opening a file with `fs.createReadStream`". To understand **why** the APIs behave the way they do (and avoid memory bottlenecks or subtle production bugs), this project connects three layers into a single narrative:

```text
Bits & Bytes (Buffer / Encoding)
        │
        ▼
Generators & Async Iterators (on-demand production)
        │
        ▼
Node.js Streams (Backpressure, highWaterMark, and safe pipelines)
```

---

## Key Concepts

### 1. Bits, Bytes, Encoding, and `Buffer`

- **From binary to text:** understanding the chain `bits → bytes → characters (ASCII / UTF-8) → hex` demystifies what `Buffer` actually holds when inspecting chunks in Node.js.
- **Variable-length UTF-8 encoding:** not every character takes 1 byte. This directly affects buffer sizing and read limits (as noted in [`custom-stream.js`](./custom-stream.js)):
  - `a-zA-Z0-9` → **1 byte** per character (a default `65536`-byte buffer holds `65,536` chars)
  - `á à â` → **2 bytes** per character (`65536 / 2` chars)
  - `👋😒` (emojis) → **4 bytes** per character (`65536 / 4` chars)
- **`Buffer` as a bridge:** `Buffer` lets you work with raw binary data in memory before decoding it into strings or forwarding it through streams.

---

### 2. Synchronous vs. Asynchronous Flow & Call Stack

Before diving into asynchronous streams, it is important to understand how execution and errors behave when synchronous code and asynchronous callbacks coexist in the same function (explored in [`sync-n-async-fn.js`](./sync-n-async-fn.js)):

- **Synchronous** validations (`throw` directly in the function body) immediately unwind the current Call Stack.
- Errors thrown inside **asynchronous** callbacks (such as `fs.stat`'s callback) run on a later Event Loop turn and are not caught by a synchronous `try/catch` around the outer call.

---

### 3. Generators & `Readable.from` with `for await...of`

- **On-demand (pull-based) production:** async generator functions (`async function *`) let you yield data chunks with asynchronous pauses between them, without loading everything into memory at once.
- **Native Stream integration:** `Readable.from(generator())` wraps an Async Generator into a Node.js `Readable` stream.
- **Safe consumption:** consuming a stream with `for await (const chunk of stream)` is one of the safest, cleanest ways to process data asynchronously while respecting the consumer's pace (demonstrated in [`readable-from-generator.js`](./readable-from-generator.js)).

---

### 4. Streams, `highWaterMark`, and Backpressure

- **Streams exist for *Backpressure*:** rather than being just a feature for reading large files, Node.js Streams exist primarily to solve **backpressure** — preventing a fast producer from overwhelming a slower consumer's memory.
- **`highWaterMark`:** sets the internal buffer threshold (in bytes by default, or in object count when `objectMode` is enabled) before the stream signals the producer to slow down.
- **Consumption modes:**
  - `stream.on('readable', ...)` with a `while ((chunk = stream.read()) !== null)` loop to explicitly pull chunks when available ([`custom-stream.js`](./custom-stream.js)).
  - `stream.on('data', ...)` (flowing mode).
  - `for await (const chunk of stream)` (modern, safe async iteration).

---

### 5. Common Pitfalls: `.pause()`, `.pipe()` vs. `pipeline()`

Important nuances highlighted in the curated references (full notes in [`refs.md`](./refs.md)):

- **`.pause()` on `on('data')` is *advisory-only*:** calling `stream.pause()` acts as an advisory signal; chunks already in flight or buffered internally may still emit `data` events before pausing takes effect.
- **Dangers of `.pipe()`:** chaining streams with `.pipe()` does not automatically propagate errors or destroy all streams in the chain on failure — which can lead to silent **memory leaks**.
- **Prefer `stream.pipeline()`:** forwards data and manages backpressure while propagating errors end-to-end and properly destroying all streams on completion or failure.

---

## Repository Structure

| File | Description |
| --- | --- |
| [`file-generator.js`](./file-generator.js) | Generates random bytes via `crypto.randomBytes` at MiB (`2**20`) or GiB (`2**30`) scale, writing to `process.stdout` to create test payloads. |
| [`readable-from-generator.js`](./readable-from-generator.js) | Uses `async function *` with `timers/promises` as the source for `Readable.from()`, consumed via `for await...of`. |
| [`custom-stream.js`](./custom-stream.js) | Custom `Readable` subclass (`CustomStream`) with configurable `highWaterMark` (`watermark: 1`), demonstrating `_read()`, `on('readable')`, and UTF-8 byte-size notes. |
| [`sync-n-async-fn.js`](./sync-n-async-fn.js) | Experiment comparing synchronous throws vs. asynchronous callbacks (`fs.stat`) within the same function. |
| [`refs.md`](./refs.md) | Documentation links, reference videos, and personal notes used as the basis for this collection. |
| [`package.json`](./package.json) | Node.js project configuration using ES Modules (`"type": "module"`). |

---

## Running the Experiments

> **Prerequisite:** Node.js with ES Modules and `import.meta.filename` support (Node.js 20.11+ / 22+ recommended).

### 1. Generate a test file (`file-generator.js`)

```bash
# Note: by default (x = 1 with 2**30), this writes 1 GiB of random data to stdout
node file-generator.js > files/sample.file
```

> **Tip:** for quick local tests, change `2**30` to `2**20` in the script to generate MiB-sized files instead of GiB.

### 2. Generator as a `Readable` Stream

```bash
node readable-from-generator.js
```

### 3. Custom `Readable` Stream & `highWaterMark`

```bash
node custom-stream.js
```

### 4. Synchronous vs. Asynchronous Call Stack Scope

```bash
node sync-n-async-fn.js
```

---

## References & Curation

Summary of the resources listed in [`refs.md`](./refs.md):

### Official Documentation
- [Node.js Streams API](https://nodejs.org/api/stream.html)
- [Class: `stream.Readable`](https://nodejs.org/api/stream.html#class-streamreadable)

### Reference Videos
- **[A Deep Dive into Node.js Streams | Masterclass](https://www.youtube.com/watch?v=edB964-YYpE)** — *Matteo Collina (OpenJS Foundation)*
  - Focuses on Streams as a **backpressure** mechanism, low-level details (such as `.pause()` on `on('data')` being *advisory-only*), and best practices like safe consumption with `for await...of`.
- **[Everything You Should Know about Node.js Streams || Exclusive Node 18 Features](https://www.youtube.com/watch?v=BdePYKgrMh0)** — *Erick Wendel*
  - Practical overview of `Buffer`, an in-depth look at `.pipe()` vs. `.pipeline()`, error handling, and avoiding *memory leaks*.
- **[Node.js Tutorial - 24 - Streams and Buffers](https://www.youtube.com/watch?v=br8VB99qPzE)**
  - Accessible introduction to Streams and Buffers, emphasizing the encoding chain: `bits → bytes → ASCII chars → hex`.
