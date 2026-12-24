// Never package a shared API key or persist a personal key.
const CONFIG = Object.freeze({
  get GOOGLE_GEMINI_API_KEY() {
    return document.getElementById("provider-key")?.value.trim() || "";
  },
  GEMINI_API_URL: "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent",
});
