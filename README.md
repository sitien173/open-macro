# OpenMacro

[![License](https://img.shields.io/badge/License-MIT%2FApache--2.0-blue.svg)](#license)
[![Rust](https://github.com/openmacro/openmacro/actions/workflows/ci.yml/badge.svg)](https://github.com/openmacro/openmacro/actions)

**OpenMacro** is a fully open-source, Windows-native text macro engine built with Rust, Tauri, and React. It acts as a developer-first alternative to tools like Text Blaze, differentiated by first-class gRPC-powered SDKs for Rust, TypeScript, and C#.

## Features

- **Global Text Expansion**: Type a trigger (e.g., `;sig`) in *any* Windows application to instantly expand it to pre-defined text.
- **Dynamic DSL & Lua Scripting**: Write simple `{variables}` or complex Lua logic to generate dynamic responses.
- **Interactive Forms**: Pop-up forms appear automatically when expanding macros that require variable inputs.
- **Developer SDKs**: Fully control the engine, subscribe to real-time expansion events, and manage snippets via strongly-typed gRPC SDKs.
- **Pluggable Sync**: Keep your snippets backed up and synced via GitHub Gists, S3/MinIO, or custom REST webhooks.

## Architecture

OpenMacro consists of two primary applications:
1. **OpenMacro Daemon (`openmacro-daemon`)**: A lightweight (< 15MB) background Rust process that uses the Windows `RawInput` API to monitor keystrokes, process snippet expansions, and host the gRPC SDK server on port `50051`.
2. **OpenMacro GUI**: A modern React application running on Tauri that provides a beautiful interface to edit snippets, configure sync adapters, and manage groups.

## Getting Started

### Installation
*(Pre-compiled binaries coming soon)*

To build from source:
```bash
# Clone the repository
git clone https://github.com/openmacro/openmacro.git
cd openmacro

# Build the background daemon
cargo build --release -p openmacro-daemon

# Build and run the Tauri GUI
cd app
npm install
npm run tauri build
```

### Quickstart

1. Launch the `openmacro-daemon`. It will automatically start listening on `localhost:50051`.
2. Open the OpenMacro Tauri app from your system tray.
3. Create a new snippet with the trigger `;hello` and the body `Hello, {date}!`.
4. Open Notepad (or any text editor) and type `;hello`. It will instantly be replaced by `Hello, 2026-05-25!`.

## Documentation

- [DSL Syntax Reference](docs/dsl-reference.md): Learn how to use `{variables}`, conditionals, loops, and form fields.
- [SDK Developer Guide](docs/sdk-guide.md): Learn how to programmatically control OpenMacro using Rust, TypeScript, or C#.

## License

This project is dual-licensed under both the MIT License and the Apache License (Version 2.0).
