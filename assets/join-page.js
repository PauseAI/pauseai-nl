import { config } from "./config.js";

// The join form is pauseai.info's, in a frame. It tells this page its height whenever its steps change
// ({ type: "pauseai-embed-resize", height }), so the frame grows with it and never scrolls on its own.
const frame = document.getElementById("join-form");
const origin = new URL(config.joinForm).origin;

window.addEventListener("message", (event) => {
  if (event.origin !== origin || event.source !== frame.contentWindow) return;
  if (event.data?.type !== "pauseai-embed-resize") return;
  const height = event.data.height;
  if (Number.isFinite(height) && height > 0) frame.style.height = `${Math.ceil(height)}px`;
});

frame.src = config.joinForm;
