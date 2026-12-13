#!/usr/bin/env bash
# Engine cross-check (PLAN §8 "Cross-check" [A]): evaluate the TypeScript engine on the fixed case list, then compare
# with pandapower / own numpy harnesses. Exits non-zero if any comparison fails (or if a step cannot run).
#   bash validation/run_all.sh            # from anywhere; works in the repository root
#   STRICT=1 bash validation/run_all.sh   # also fail on the diagnosed, documented model differences (KNOWN D-n)
# Needs: node + this repo's node_modules (esbuild), python3 with numpy and pandapower (3.5.6 tested).
set -euo pipefail
cd "$(dirname "$0")/.."

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "== versions"
node --version
python3 -c "import numpy, pandapower; print('numpy', numpy.__version__, '| pandapower', pandapower.__version__)"

echo "== engine dump (esbuild bundle of validation/dump_engine.ts)"
npx --no-install esbuild validation/dump_engine.ts --bundle --platform=node --format=esm --log-level=warning \
  --outfile="$tmp/dump_engine.mjs"
node "$tmp/dump_engine.mjs" validation/out

fail=0
echo
echo "== short circuit (validation/check_sc.py)"
python3 validation/check_sc.py validation/out/engine.json || fail=1
echo
echo "== per-unit (validation/check_pu.py)"
python3 validation/check_pu.py validation/out/engine.json || fail=1
echo
echo "== three-phase (validation/check_3ph.py)"
python3 validation/check_3ph.py validation/out/engine.json || fail=1
echo
echo "== AC power and power factor (validation/check_power.py)"
python3 validation/check_power.py validation/out/engine.json || fail=1
echo
echo "== distribution transformer (validation/check_tx.py)"
python3 validation/check_tx.py validation/out/engine.json || fail=1
echo
echo "== reliability indices and FLISR (validation/check_rel.py)"
python3 validation/check_rel.py validation/out/engine.json || fail=1

echo
echo "== transformer loading, IEC 60076-7 (validation/dump_load.ts, validation/check_load.py)"
npx --no-install esbuild validation/dump_load.ts --bundle --platform=node --format=esm --log-level=warning \
  --outfile="$tmp/dump_load.mjs"
node "$tmp/dump_load.mjs" validation/out
python3 validation/check_load.py validation/out/load.json || fail=1

echo
echo "== MV cable sizing (validation/dump_cable.ts, validation/check_cable.py)"
npx --no-install esbuild validation/dump_cable.ts --bundle --platform=node --format=esm --log-level=warning \
  --outfile="$tmp/dump_cable.mjs"
node "$tmp/dump_cable.mjs" validation/out
python3 validation/check_cable.py validation/out/cable.json || fail=1

echo
echo "== rooftop PV on LV feeders (validation/dump_pv.ts, validation/check_pv.py)"
npx --no-install esbuild validation/dump_pv.ts --bundle --platform=node --format=esm --log-level=warning \
  --outfile="$tmp/dump_pv.mjs"
node "$tmp/dump_pv.mjs" validation/out
python3 validation/check_pv.py validation/out/pv.json || fail=1

echo
echo "== earthing and earth potential rise (validation/dump_earth.ts, validation/check_earth.py)"
npx --no-install esbuild validation/dump_earth.ts --bundle --platform=node --format=esm --log-level=warning \
  --outfile="$tmp/dump_earth.mjs"
node "$tmp/dump_earth.mjs" validation/out
python3 validation/check_earth.py validation/out/earth.json || fail=1

echo
echo "== transformer protection built up (validation/dump_tprot.ts, validation/check_tprot.py)"
npx --no-install esbuild validation/dump_tprot.ts --bundle --platform=node --format=esm --log-level=warning \
  --outfile="$tmp/dump_tprot.mjs"
node "$tmp/dump_tprot.mjs" validation/out
python3 validation/check_tprot.py validation/out/tprot.json || fail=1

echo
echo "== interlocking (validation/dump_ilock.ts, validation/check_ilock.py)"
npx --no-install esbuild validation/dump_ilock.ts --bundle --platform=node --format=esm --log-level=warning \
  --outfile="$tmp/dump_ilock.mjs"
node "$tmp/dump_ilock.mjs" validation/out
python3 validation/check_ilock.py validation/out/ilock.json || fail=1

echo
if [ "$fail" -ne 0 ]; then echo "CROSS-CHECK FAILED"; exit 1; fi
echo "CROSS-CHECK PASSED"
