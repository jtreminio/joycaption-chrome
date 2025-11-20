import * as settings from "./settings";
import { loadSettings } from "./config";
import { generateCaptionForImage } from "./api";

async function setupContextMenus() {
  await chrome.contextMenus.removeAll();

  const config = await loadSettings();

  // Parent item
  const parentId = "joycaption-root";
  chrome.contextMenus.create({
    id: parentId,
    title: "JoyCaption",
    contexts: ["image"]
  });

  // Default item that uses MENU_DEFAULT_PROMPT.
  chrome.contextMenus.create({
    id: settings.DEFAULT_MENU_ID,
    parentId: parentId,
    title: "Default Prompt",
    contexts: ["image"]
  });

  // Separator
  chrome.contextMenus.create({
    id: "joycaption-separator-1",
    parentId: parentId,
    type: "separator",
    contexts: ["image"]
  });

  for (const prompt of config.prompts) {
    chrome.contextMenus.create({
      id: prompt.title,
      parentId: parentId,
      title: prompt.title,
      contexts: ["image"]
    });
  }
}

chrome.runtime.onInstalled.addListener(() => {
  setupContextMenus();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.joycaptionSettings) {
    setupContextMenus();
  }
});

chrome.contextMenus.onClicked.addListener(
  async (
    info: chrome.contextMenus.OnClickData,
    tab?: chrome.tabs.Tab | undefined
  ): Promise<void> => {
    const config = await loadSettings();
    let promptText: string | undefined;

    if (info.menuItemId === settings.DEFAULT_MENU_ID) {
      const defaultPrompt = config.prompts.find(p => p.title === config.defaultPromptKey);
      promptText = defaultPrompt?.content;
    } else {
      const prompt = config.prompts.find(p => p.title === info.menuItemId);
      promptText = prompt?.content;
    }

    if (!promptText || !info.srcUrl) {
      console.error("JoyCaption: no prompt text or image URL found.");
      return;
    }

    if (!tab || tab.id === undefined) {
      console.error("JoyCaption: no active tab to read image from.");
      return;
    }

    try {
      let imageDataUrl: string;
      try {
        console.log("JoyCaption: attempting to fetch image directly...");
        imageDataUrl = await fetchImageAsBase64(info.srcUrl);
      } catch (fetchErr) {
        console.warn("JoyCaption: fetch failed, trying fallback (canvas injection)...", fetchErr);
        imageDataUrl = await getImageDataUrlFromPage(
          tab.id,
          info.frameId,
          info.srcUrl
        );
      }

      const caption = await generateCaptionForImage(imageDataUrl, promptText);

      await sendMessageToTab(tab.id, {
        type: "joycaption:showOverlay",
        text: caption,
      });
    } catch (err: unknown) {
      console.error("JoyCaption: error while generating caption.", err);

      if (!tab || tab.id === undefined) {
        return;
      }

      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (message: string) => {
          alert("JoyCaption error:\n\n" + message);
        },
        args: [
          String(err && err instanceof Error && err.message ? err.message : err)
        ]
      });
    }
  }
);

async function sendMessageToTab(tabId: number, message: any): Promise<void> {
  try {
    await chrome.tabs.sendMessage(tabId, message);
  } catch (err: any) {
    const msg = err.message || "";
    // Check for common connection errors indicating the content script is missing
    if (msg.includes("Receiving end does not exist") || msg.includes("Could not establish connection")) {
      console.warn("JoyCaption: content script missing, injecting now...");
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["build/overlay.js"]
      });
      // Retry sending the message
      await chrome.tabs.sendMessage(tabId, message);
    } else {
      throw err;
    }
  }
}

async function fetchImageAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get("Content-Type");
  if (!contentType || !contentType.startsWith("image/")) {
    throw new Error(`Invalid Content-Type: ${contentType}`);
  }

  const blob = await response.blob();
  if (blob.size === 0) {
    throw new Error("Fetched image is empty (0 bytes)");
  }

  // Convert to PNG using OffscreenCanvas
  // This ensures we always send a supported format (PNG) to the API,
  // even if the source was WebP or another format.
  const bitmap = await createImageBitmap(blob);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get 2D context from OffscreenCanvas");
  }
  ctx.drawImage(bitmap, 0, 0);
  const pngBlob = await canvas.convertToBlob({ type: "image/png" });

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        if (!reader.result.startsWith("data:image/png")) {
          reject(new Error(`Invalid data URL prefix: ${reader.result.substring(0, 20)}...`));
          return;
        }
        console.log("JoyCaption: converted to PNG base64 start:", reader.result.substring(0, 50));
        resolve(reader.result);
      } else {
        reject(new Error("Failed to convert PNG blob to base64."));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(pngBlob);
  });
}

interface ImageDataUrlResult {
  ok: boolean;
  dataUrl?: string;
  error?: string;
}

async function getImageDataUrlFromPage(
  tabId: number,
  frameId: number | undefined,
  imageUrl: string
): Promise<string> {
  const target = typeof frameId === "number"
    ? { tabId, frameIds: [frameId] }
    : { tabId };

  const [injectionResult] = await chrome.scripting.executeScript({
      target,
      func: (src: string): ImageDataUrlResult => {
        const img = Array.from(document.images).find((el) => el.src === src) ?? null;

        if (!img) {
          return {
            ok: false,
            error: "Image element not found for src: " + src
          };
        }

        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          return { ok: false, error: "Canvas 2D context not available." };
        }

        try {
          ctx.drawImage(img, 0, 0);
          const dataUrl = canvas.toDataURL("image/png");
          return { ok: true, dataUrl };
        } catch (e) {
          return {
            ok: false,
            error: e instanceof Error ? e.message : String(e)
          };
        }
      },
      args: [imageUrl]
    });

  if (!injectionResult || !injectionResult.result) {
    throw new Error("Failed to retrieve image data from page.");
  }

  const result = injectionResult.result;
  if (!result.ok) {
    throw new Error(result.error || "Unknown error retrieving image data.");
  }

  if (!result.dataUrl) {
    throw new Error("Image data URL missing from result.");
  }

  return result.dataUrl;
}
