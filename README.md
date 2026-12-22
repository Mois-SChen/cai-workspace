# cai-workspace
CAI Workspace — browser-based Computer-Assisted Interpreting practice tool (live + playback modes)

## Free, key-free engines (default)

- **ASR:** in-browser streaming speech recognition (sherpa-onnx WebAssembly, Chinese + English, or Chinese/Cantonese/English). The model (~200–240 MB) downloads once from the `Mois-S` Hugging Face Spaces and is then cached; audio never leaves the computer. Works for microphone, tab/system audio and uploaded files.
- **MT:** the Chrome/Edge built-in on-device translator (desktop Chrome 138+). If it is unavailable, the app switches to the free Google endpoint.

## Three interpreting modes

One page, one engine catalog; each mode shows only the engines that apply and remembers its own choice.

- **CACI — consecutive** (default): *phase 1* captures the source (tab, system audio or microphone) and shows a live transcript as notes, while the audio is kept in the tab's memory; *phase 2* recognizes the whole passage again with a separate, quality-first ASR engine (free: same in-browser model on whole utterances, or in-browser Whisper; with a key: Groq/OpenAI Whisper, SiliconFlow SenseVoice, custom) and translates each sentence with the preceding text as context. A button switches between phase-1 notes and the phase-2 result.
- **CAST — sight translation**: paste text, or load/paste/photograph an image and run OCR (free: Tesseract.js in the browser; with a key: GLM-4.6V-Flash (free model), Qwen-VL-OCR, OpenAI vision, custom). The OCR text can be corrected, then it is shown sentence by sentence with an MT reference. No ASR.
- **CASI — simultaneous**: the low-latency live/playback workflow above.

## Panel, guide and theme

- The left panel lists the steps of the current mode in the order they are done (1 → 3 or 4). The step to do now is outlined and unfolded; finished steps get a check mark. Optional tools (terminology, display, export, diagnostics) sit below the steps.
- A floating guide points at the next button. It overlays the page, takes no layout space, puts itself away while text is streaming, and can be turned off with the “引导” button. Longer explanations are in the “?” tips.
- Light theme by default, dark theme with one click. Both choices are remembered in the browser (`cai_guide`, `cai_theme`).
- Interface language: 中文 or English, switched in the top bar at any time, one language at a time. It follows the browser language on the first visit and is then remembered (`cai_lang`). It does not affect recognition or translation. To add a text, write it in Chinese in the code (`tr('…')`, or plain text in the HTML) and add the English to the `EN` table. Exported field names and the run log stay in English.
- What is on the surface: the next action, progress, and problems. Explanations are in "?" tips, buttons appear only when they can be used, and finished or idle states are not spelled out.
