import { config } from "./config.js";

// The home page's links, from config.js.
for (const link of document.querySelectorAll("a[data-config]")) link.href = config[link.dataset.config];

// The Luma calendar's upcoming events. It stays hidden without JavaScript; the link to Luma is always there.
const events = document.getElementById("events");
events.querySelector("iframe").src = config.lumaEmbed;
events.hidden = false;
