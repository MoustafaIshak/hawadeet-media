#!/bin/bash
# setup.sh : installs the video tools of the tools branch into their fixed places (/root/fix, /root/sh, /root/scripts, /root/asr). Safe to run again.
set -e
R=$(cd "$(dirname "$0")"; pwd)
mkdir -p /root/fix/engine2 /root/fix/engine3 /root/fix/new /root/sh /root/scripts /root/asr /root/.fonts
cp $R/engine2/* /root/fix/engine2/; cp $R/engine3/* /root/fix/engine3/; cp -r $R/maker/* /root/fix/new/; cp $R/shorts/* /root/sh/; cp $R/scripts/* /root/scripts/; cp $R/fonts/* /root/.fonts/; fc-cache -f >/dev/null 2>&1 || true
fc-list | grep -qi "Noto Color Emoji" || (apt-get update -qq && apt-get install -y -qq fonts-noto-color-emoji) || echo "WARNING: no emoji font"
which ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg)
python3 -c "import playwright, onnxruntime, numpy, soundfile" 2>/dev/null || pip install -q --break-system-packages playwright onnxruntime numpy soundfile
python3 - <<'P' || python3 -m playwright install --with-deps chromium
from playwright.sync_api import sync_playwright
with sync_playwright() as p: p.chromium.launch().close()
P
M=sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12
[ -f /root/asr/$M/model.int8.onnx ] || (cd /root/asr && curl -sSLf -O https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/$M.tar.bz2 && tar xf $M.tar.bz2 && rm $M.tar.bz2)
MEDIA=${MEDIA:-/tmp/tb/m}; [ -d $MEDIA/.git ] || { mkdir -p $MEDIA; cd $MEDIA; git init -q; git remote add origin https://github.com/MoustafaIshak/hawadeet-media.git; }
echo SETUP OK
