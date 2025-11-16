interface OverlayMessage {
  type: string;
  text: string;
}

interface SendResponse {
  (response: unknown): void;
}

chrome.runtime.onMessage.addListener((
  message: OverlayMessage,
  _sender: chrome.runtime.MessageSender,
  _sendResponse: SendResponse,
): void => {
  if (!message || message.type !== "joycaption:showOverlay" || !message.text) {
    return;
  }

  const overlay = document.createElement("div");
  overlay.id = "joycaption-overlay";
  overlay.style.position = "fixed";
  overlay.style.right = "16px";
  overlay.style.bottom = "16px";
  overlay.style.width = "480px";
  overlay.style.zIndex = "2147483647";
  overlay.style.background = "rgba(17, 24, 39, 0.97)";
  overlay.style.color = "#f9fafb";
  overlay.style.borderRadius = "8px";
  overlay.style.boxShadow = "0 10px 25px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(31, 41, 55, 0.8)";
  overlay.style.padding = "12px 12px 10px";
  overlay.style.fontFamily = "system-ui, sans-serif";
  overlay.style.fontSize = "13px";

  const header = document.createElement("div");
  header.style.display = "flex";
  header.style.alignItems = "center";
  header.style.justifyContent = "space-between";
  header.style.marginBottom = "6px";

  const title = document.createElement("div");
  title.textContent = "JoyCaption result";
  title.style.fontWeight = "600";

  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.gap = "6px";

  const textarea = document.createElement("textarea");
  textarea.value = String(message.text);
  textarea.readOnly = false;
  textarea.style.width = "100%";
  textarea.style.height = "280px";
  textarea.style.resize = "both";
  textarea.style.borderRadius = "6px";
  textarea.style.border = "1px solid #4b5563";
  textarea.style.background = "#111827";
  textarea.style.color = "#e5e7eb";
  textarea.style.padding = "6px 8px";
  textarea.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace";
  textarea.style.fontSize = "12px";
  textarea.style.boxSizing = "border-box";
  textarea.style.outline = "none";

  const copyBtn = document.createElement("button");
  copyBtn.textContent = "Copy";
  copyBtn.style.cursor = "pointer";
  copyBtn.style.border = "none";
  copyBtn.style.borderRadius = "4px";
  copyBtn.style.padding = "4px 10px";
  copyBtn.style.fontSize = "12px";
  copyBtn.style.background = "#4f46e5";
  copyBtn.style.color = "#eef2ff";

  copyBtn.addEventListener("click", async () => {
    const originalText = copyBtn.textContent;
    const originalBg = copyBtn.style.background;
    const originalColor = copyBtn.style.color;

    try {
      await navigator.clipboard.writeText(textarea.value);

      copyBtn.textContent = "✓";
      copyBtn.style.background = "#16a34a";
      copyBtn.style.color = "#ecfdf5";

      setTimeout(() => {
        copyBtn.textContent = originalText;
        copyBtn.style.background = originalBg;
        copyBtn.style.color = originalColor;
      }, 1200);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("JoyCaption: manual copy failed.", err);
    }
  });

  const closeBtn = document.createElement("button");
  closeBtn.textContent = "✕";
  closeBtn.style.cursor = "pointer";
  closeBtn.style.border = "none";
  closeBtn.style.borderRadius = "4px";
  closeBtn.style.padding = "4px 8px";
  closeBtn.style.fontSize = "12px";
  closeBtn.style.background = "transparent";
  closeBtn.style.color = "#9ca3af";

  closeBtn.addEventListener("mouseenter", () => {
    closeBtn.style.background = "rgba(55, 65, 81, 0.9)";
    closeBtn.style.color = "#f9fafb";
  });

  closeBtn.addEventListener("mouseleave", () => {
    closeBtn.style.background = "transparent";
    closeBtn.style.color = "#9ca3af";
  });

  closeBtn.addEventListener("click", () => {
    if (overlay.parentElement) {
      overlay.parentElement.removeChild(overlay);
    }
  });

  actions.appendChild(copyBtn);
  actions.appendChild(closeBtn);
  header.appendChild(title);
  header.appendChild(actions);
  overlay.appendChild(header);
  overlay.appendChild(textarea);

  document.documentElement.appendChild(overlay);
});
