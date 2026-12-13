import { config } from "./config.js";

// The home page's links, from config.js.
for (const link of document.querySelectorAll("a[data-config]")) link.href = config[link.dataset.config];
