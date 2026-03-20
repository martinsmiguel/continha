---
title: Development Environment Setup
type: runbook
created: 2026-03-17
author: Miguel Martins
language: en
last_validated: 2026-03-17
validation_method: manual
---

# Development Environment Setup

**Version:** 1.0
**Last updated:** 2026-03-17

---

## Objective

Configure complete environment for Continha development (Tauri 2.0 + Rust + SvelteKit).

---

## Prerequisites

- [ ] macOS 12+ (or Windows 10+/Linux)
- [ ] Internet access
- [ ] 10GB+ free space
- [ ] Terminal/Command prompt

---

## Procedure

### 1. Install Rust

```bash
# Via rustup (official)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# After installation, restart terminal or run:
source $HOME/.cargo/env

# Verify installation
rustc --version
# Expected: rustc 1.70.0 or higher
cargo --version
```

**Verification:**
```
rustc 1.70.0 (or higher)
cargo 1.70.0 (or higher)
```

---

### 2. Install Node.js

```bash
# Via Homebrew (macOS)
brew install node

# Or via nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Verify installation
node --version
npm --version
```

**Verification:**
```
v18.0.0 (or higher)
npm 9.0.0 (or higher)
```

---

### 3. Install Tauri Dependencies (macOS)

```bash
# Xcode Command Line Tools
xcode-select --install

# If already installed, verify:
xcode-select -p
```

**Verification:**
```
/Applications/Xcode.app/Contents/Developer
# or
/Library/Developer/CommandLineTools
```

---

### 4. Install Tauri CLI

```bash
cargo install tauri-cli

# Verify installation
cargo tauri --version
```

**Verification:**
```
tauri-cli 2.x.x
```

---

### 5. Project Setup

```bash
# 1. Clone repository
git clone <repository-url>
cd continha

# 2. Install Node dependencies
npm install

# 3. Verify Tauri installation
npm run tauri -- --version

# 4. Initial build (installs Rust dependencies)
cd src-tauri
cargo build
cd ..
```

**Verification:**
```
Compiling continha...
Finished dev [unoptimized + debuginfo] target(s)
```

---

### 6. Run in Development Mode

```bash
# Full development mode (frontend + backend)
npm run tauri dev

# App should open in a window
# Frontend: http://localhost:1420
# Backend: running via Tauri
```

**Verification:**
```
VITE v6.x.x ready in XXX ms

Local: http://localhost:1420/
Network: use --host to expose

Running DevCommand (`cargo run`)
Compiling continha v0.1.0
Finished dev profile ...
Running `target/debug/continha`
```

---

## Rollback

If something goes wrong:

1. Clean Node cache:
```bash
rm -rf node_modules
rm package-lock.json
npm install
```

2. Clean Rust cache:
```bash
cd src-tauri
cargo clean
cd ..
```

3. Clean Tauri build:
```bash
rm -rf src-tauri/target
rm -rf dist
rm -rf .svelte-kit
```

4. Restart from step 5

---

## Common Issues

### Error: "cannot find rustup"

```
Error: rustup not found
```

**Solution:**
```bash
# Add to PATH
export PATH="$HOME/.cargo/bin:$PATH"

# Or restart terminal
```

### Error: "command not found: cargo"

```
zsh: command not found: cargo
```

**Solution:**
```bash
# Reload shell
source ~/.zshrc
# or
source ~/.bashrc
```

### Error: "failed to run custom build command"

```
error: failed to run custom build command for `continha`
```

**Solution:**
```bash
# Clean and rebuild
cargo clean
cargo build
```

### Error: "port already in use"

```
Error: Port 1420 is already in use
```

**Solution:**
```bash
# Find process
lsof -i :1420
# Kill process
kill -9 <PID>
```

---

## References

- [Tauri Prerequisites](https://tauri.app/v1/guides/getting-started/prerequisites)
- [Rust Installation](https://www.rust-lang.org/tools/install)
- [Node.js Installation](https://nodejs.org/)

---

## Next Steps

After complete setup:

1. Read [DEVELOPMENT.md](DEVELOPMENT.md) - Workflow
2. Read [product/OVERVIEW.md](../product/OVERVIEW.md) - Product overview
3. Configure IDE (VS Code recommended)
