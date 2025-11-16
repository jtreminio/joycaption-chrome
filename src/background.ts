import * as settings from "./settings";
import { loadSettings } from "./config";
import { generateCaptionForImage } from "./api";

chrome.runtime.onInstalled.addListener(() => {
  // Default item that uses MENU_DEFAULT_PROMPT.
  chrome.contextMenus.create({
    id: settings.DEFAULT_MENU_ID,
    title: "JoyCaption (Default)",
    contexts: ["image"]
  });

  // Visual separator between the default entry and the rest of the prompts.
  chrome.contextMenus.create({
    id: "joycaption-separator-1",
    type: "separator",
    contexts: ["image"]
  });

  for (const label of Object.keys(settings.MENU_PROMPTS)) {
    chrome.contextMenus.create({
      id: label,
      title: label,
      contexts: ["image"]
    });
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
      promptText = config.menuPrompts[config.defaultPromptKey];
    } else {
      promptText = config.menuPrompts[info.menuItemId as string];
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
      const imageDataUrl = await getImageDataUrlFromPage(
        tab.id,
        info.frameId,
        info.srcUrl
      );

      chrome.tabs.sendMessage(tab.id, {
        type: "joycaption:showOverlay",
        text: await generateCaptionForImage(imageDataUrl, promptText),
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
