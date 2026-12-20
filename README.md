# cai-workspace
CAI Workspace — browser-based Computer-Assisted Interpreting practice tool (live + playback modes)

## Free, key-free engines (default)

- **ASR:** in-browser streaming speech recognition (sherpa-onnx WebAssembly, Chinese + English, or Chinese/Cantonese/English). The model (~200–240 MB) downloads once from the `Mois-S` Hugging Face Spaces and is then cached; audio never leaves the computer. Works for microphone, tab/system audio and uploaded files.
- **MT:** the Chrome/Edge built-in on-device translator (desktop Chrome 138+). If it is unavailable, the app switches to the free Google endpoint.

## Three interpreting modes

One page, one engine catalog; each mode shows only the engines that apply and remembers its own choice.

- **CASI — simultaneous** (default): the low-latency live/playback workflow above.
- **CACI — consecutive**: *phase 1* captures the source (tab, system audio or microphone) and shows a live transcript as notes, while the audio is kept in the tab's memory; *phase 2* recognizes the whole passage again with a separate, quality-first ASR engine (free: same in-browser model on whole utterances, or in-browser Whisper; with a key: Groq/OpenAI Whisper, SiliconFlow SenseVoice, custom) and translates each sentence with the preceding text as context. A button switches between phase-1 notes and the phase-2 result.
- **CAST — sight translation**: paste text, or load/paste/photograph an image and run OCR (free: Tesseract.js in the browser; with a key: GLM-4.6V-Flash (free model), Qwen-VL-OCR, OpenAI vision, custom). The OCR text can be corrected, then it is shown sentence by sentence with an MT reference. No ASR.
