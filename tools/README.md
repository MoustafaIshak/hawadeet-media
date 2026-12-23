# Hawadeet motion re-render tool (rebuilt 23 Dec 2026)
Re-renders the character scenes of an already-published episode with movement, keeping the old audio,
intro/title/map/facts/moral/outro segments.
1. tools/bounds2.py — finds iris scene boundaries + hook end in old videos (old/*.mp4, 25 fps) -> bounds.json
2. tools/gen/parse.py — parses story batch md -> stories.json; casts.py = per-story cast/background settings
3. tools/engine/story.sh DOC — gen.py -> render.py (Playwright, 2 workers) -> splice.py -> work/DOC/final.mp4
Fonts needed: Cairo + Lalezar (google/fonts) in ~/.fonts.
