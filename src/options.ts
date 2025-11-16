import { loadSettings, saveSettings, JoyCaptionSettings } from "./config";
import * as defaults from "./settings";

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing element with id "${id}"`);
  }
  return el as T;
}

document.addEventListener("DOMContentLoaded", async () => {
  const apiUrlInput = byId<HTMLInputElement>("jc-api-url");
  const apiKeyInput = byId<HTMLInputElement>("jc-api-key");
  const modelIdInput = byId<HTMLInputElement>("jc-model-id");
  const defaultPromptSelect = byId<HTMLSelectElement>("jc-default-prompt");
  const promptsContainer = byId<HTMLDivElement>("jc-prompts-container");
  const form = byId<HTMLFormElement>("jc-options-form");
  const statusEl = byId<HTMLDivElement>("jc-save-status");

  const current = await loadSettings();

  apiUrlInput.value = current.apiUrl;
  apiKeyInput.value = current.apiKey;
  modelIdInput.value = current.modelId;

  for (const [key, defaultText] of Object.entries(defaults.MENU_PROMPTS)) {
    const wrapper = document.createElement("div");
    wrapper.style.marginBottom = "12px";

    const label = document.createElement("label");
    label.textContent = key;
    label.style.display = "block";
    label.style.fontWeight = "600";
    label.style.marginBottom = "4px";

    const textarea = document.createElement("textarea");
    textarea.id = `jc-prompt-${key}`;
    textarea.dataset.promptKey = key;
    textarea.value = current.menuPrompts[key] ?? defaultText;
    textarea.rows = 3;
    textarea.style.width = "100%";

    wrapper.appendChild(label);
    wrapper.appendChild(textarea);
    promptsContainer.appendChild(wrapper);
  }

  for (const key of Object.keys(defaults.MENU_PROMPTS)) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = key;
    if (key === current.defaultPromptKey) {
      opt.selected = true;
    }
    defaultPromptSelect.appendChild(opt);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const next: JoyCaptionSettings = {
      apiUrl: apiUrlInput.value.trim() || defaults.API_URL,
      apiKey: apiKeyInput.value.trim(),
      modelId: modelIdInput.value.trim() || defaults.MODEL_ID,
      menuPrompts: {},
      defaultPromptKey: defaultPromptSelect.value || defaults.DEFAULT_PROMPT_KEY
    };

    const textareas =
      promptsContainer.querySelectorAll<HTMLTextAreaElement>("textarea[data-prompt-key]");
    textareas.forEach((ta) => {
      const key = ta.dataset.promptKey;
      if (!key) return;
      next.menuPrompts[key] = ta.value;
    });

    try {
      await saveSettings(next);
      statusEl.textContent = "Saved.";
      setTimeout(() => {
        statusEl.textContent = "";
      }, 1500);
    } catch (err) {
      console.error("JoyCaption: failed to save settings", err);
      statusEl.textContent = "Failed to save settings. See console.";
    }
  });
});
