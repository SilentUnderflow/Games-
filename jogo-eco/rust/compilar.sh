#!/bin/sh
# Compila o Rust e guarda o resultado em ../eco.wasm.js, para a página abrir até sem servidor.
# Precisa de Rust (rustup.rs) e do alvo: rustup target add wasm32-unknown-unknown
set -e
cd "$(dirname "$0")"
cargo build --release --target wasm32-unknown-unknown
{ printf '// Gerado por rust/compilar.sh a partir de rust/src. Não edite.\nconst ECO_WASM="'; base64 < target/wasm32-unknown-unknown/release/eco.wasm | tr -d '\n'; printf '";\n'; } > ../eco.wasm.js
