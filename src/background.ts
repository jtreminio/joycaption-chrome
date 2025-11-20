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
      const imageDataUrl = await fetchImageAsBase64(info.srcUrl);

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

async function fetchImageAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
  }
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to convert image to base64."));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
