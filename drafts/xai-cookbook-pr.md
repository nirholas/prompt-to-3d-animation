# Draft: pull request to xai-org/xai-cookbook

Not opened. The owner opens it, only after Eric Zakariasson says a 3D example is welcome.
The live numbers below are filled in from the five live runs on 2026-12-19. The one spot left is `<attach demo.mp4>`:
record a live run first (`bash media/record-demo.sh`, which writes `media/demo.mp4`), then attach it.

**Title:** `[Content] Prompt to 3D Animation`

---

## Description
Summary:
- Adds `examples/prompt-to-3d-animation/`, a TypeScript app: type a move ("a victory dance", "a zombie walk"), Grok writes a shot plan made for motion capture as structured output, Grok Imagine films a person doing the move, MediaPipe pose estimation finds the skeleton in every frame in the browser, and the motion is retargeted onto a rigged 3D character. Grok vision then looks at the video and the animation side by side and returns a structured verdict, a score per body part and named problems, with one capped retry when it fails. You download an animated GLB (clip named after the move) and a BVH, and `output/<move>/` keeps the video and a `report.json` with each step's settings and cost.
- Runs the same way as the other TypeScript recipes: `npm run web` for a notebook-style page (each step is a cell, the video and the 3D view play side by side in sync, Stop cancels a run), and `npm start -- "a backflip"` in the terminal, which runs the same browser code in headless Chromium.
- Uses `@grok/sdk` (`^0.2.14`) the way the other recipes do: `client.responses.create()` with a JSON schema and streaming, `client.videos.generate()` then `client.videos.get()` polling, `client.images.generate()` for the optional reference picture, and `usage.cost_usd` for the running cost.
- Ran `uv run catalog/build.py`: "Catalog OK: 31 examples, all relative links resolve". Front matter validates against `catalog/schema.json`.

Why this change matters:
- There's no 3D or animation example in the cookbook yet. This one takes Grok Imagine into games and 3D: animation is one of the slowest parts of making a game, and here a clip costs about as much as a few seconds of video.
- It teaches API skills the other recipes touch only in part: planning a video for a downstream machine task with structured output, using Grok vision as a judge with a schema and a bounded retry, and adding up cost across text, image, and video calls.

Measured without and with the API:
- Capture tested on 13 openly licensed clips of people from Wikimedia Commons, cut to 8 s MP4 like an Imagine clip: the ones shot the way the plan asks (one person, still camera, whole body, a good size in frame) came out usable; bystanders, panning cameras, crops, tiny performers, and fast blurred flips didn't. The README's "What works and what doesn't" says which. On five live Grok Imagine runs (victory dance, zombie walk, sit down on a chair; two of them also image-to-video) every clip followed the plan: one person, locked-off camera, whole body in 100% of frames, and every take passed the check first time (scores 72 to 88). A backflip clip was framed just as well, but MediaPipe loses the body upside down, so flips stay out of reach of the capture.
- Live runs (`npm run test:live`, five runs): cost $0.86 / $0.86 / $1.20 (min / median / max), time 246 / 303 / 450 s on a shared 4-core machine without a GPU. Filming is about 40 s; the rest is pose estimation on the CPU.

Dependencies: `three` (MIT), `@mediapipe/tasks-vision` (Apache-2.0), `playwright-core` (Apache-2.0, terminal mode and tests only). The pose model downloads on first run from Google's fixed URL and is checked against a pinned SHA-256. The character is a mannequin built in code, so there's no third-party asset. Two short CC BY-SA 4.0 and CC0 test clips from Wikimedia Commons are credited in `NOTICE`.

Tests: `npm test` (unit, integration against a mock of the API with real pose estimation on the fixture clips, and Playwright end-to-end through the page, including Stop and error states), `npm run typecheck`, `npm run test:live` (stops before a $15 total).

Demo: <attach demo.mp4>. It's 30 to 60 seconds of the app running; host it wherever the other examples' `video:` files live and I'll add the URL to the front matter, or tell me where to put it.

## Type(s) of Change
- [x] New Content
- [ ] Content Improvement (e.g., enhancing existing content)
- [ ] Bug Fix
- [ ] Other

## Checklist
- [x] Read "How to Contribute" in `CONTRIBUTING.md`
- [x] Code follows style guidelines in "How to Contribute"
- [x] Included relevant dependencies
- [x] API key is not in committed files
- [x] Notebook runs end-to-end with cell outputs shown and no errors (a TypeScript app, not a notebook: `npm test` and the live run pass)
- [x] Filled in the front matter in the example's README and ran `uv run catalog/build.py` (if PR adds an example)
