#!/bin/sh
set -eu
clang --target=wasm32 -ffast-math -fno-builtin -O3 -nostdlib src/raster.c \
  -Wl,--no-entry -Wl,--export=begin -Wl,--export=raster -Wl,--export=resolve \
  -Wl,--export=__heap_base -Wl,--export-memory -Wl,--strip-all -o assets/raster.wasm
