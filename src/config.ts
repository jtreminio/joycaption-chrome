import * as defaults from "./settings";

export interface JoyCaptionSettings {
  apiUrl: string;
  apiKey: string;
  modelId: string;
  menuPrompts: Record<string, string>;
  defaultPromptKey: string;
}

const STORAGE_KEY = "joycaptionSettings";

export const DEFAULT_SETTINGS: JoyCaptionSettings = {
  apiUrl: defaults.API_URL,
  apiKey: defaults.API_KEY,
  modelId: defaults.MODEL_ID,
  menuPrompts: { ...defaults.MENU_PROMPTS },
  defaultPromptKey: defaults.DEFAULT_PROMPT_KEY
};

export function loadSettings(): Promise<JoyCaptionSettings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(STORAGE_KEY, (result) => {
      const stored = (result[STORAGE_KEY] ?? {}) as Partial<JoyCaptionSettings>;

      const merged: JoyCaptionSettings = {
        apiUrl: stored.apiUrl ?? DEFAULT_SETTINGS.apiUrl,
        apiKey: stored.apiKey ?? DEFAULT_SETTINGS.apiKey,
        modelId: stored.modelId ?? DEFAULT_SETTINGS.modelId,
        menuPrompts: {
          ...DEFAULT_SETTINGS.menuPrompts,
          ...(stored.menuPrompts ?? {})
        },
        defaultPromptKey: stored.defaultPromptKey ?? DEFAULT_SETTINGS.defaultPromptKey
      };

      resolve(merged);
    });
  });
}

export function saveSettings(settings: JoyCaptionSettings): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set(
      {
        [STORAGE_KEY]: settings
      },
      () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      }
    );
  });
}
