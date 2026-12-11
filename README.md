# cai-workspace
CAI Workspace — browser-based Computer-Assisted Interpreting practice tool (live + playback modes)

## Free, key-free engines (default)

- **ASR:** in-browser streaming speech recognition (sherpa-onnx WebAssembly, Chinese + English, or Chinese/Cantonese/English). The model (~200–240 MB) downloads once from the `Mois-S` Hugging Face Spaces and is then cached; audio never leaves the computer. Works for microphone, tab/system audio and uploaded files.
- **MT:** the Chrome/Edge built-in on-device translator (desktop Chrome 138+). If it is unavailable, the app switches to the free Google endpoint.
