import * as defaults from "./settings";

export interface JoyCaptionSettings {
  apiUrl: string;
  apiKey: string;
  modelId: string;
  temperature: number;
  topP: number;
  presencePenalty: number;
  prompts: defaults.PromptDefinition[];
  defaultPromptKey: string;
}

const STORAGE_KEY = "joycaptionSettings";

export const DEFAULT_SETTINGS: JoyCaptionSettings = {
  apiUrl: defaults.API_URL,
  apiKey: defaults.API_KEY,
  modelId: defaults.MODEL_ID,
  temperature: defaults.DEFAULT_TEMPERATURE,
  topP: defaults.DEFAULT_TOP_P,
  presencePenalty: defaults.DEFAULT_PRESENCE_PENALTY,
  prompts: [...defaults.MENU_PROMPTS],
  defaultPromptKey: defaults.DEFAULT_PROMPT_KEY
};

export function loadSettings(): Promise<JoyCaptionSettings> {
  return new Promise((resolve) => {
    // Try local storage first (new location)
    chrome.storage.local.get(STORAGE_KEY, (localResult) => {
      const localStored = (localResult[STORAGE_KEY] ?? {}) as any;

      // If we have settings in local storage, use them.
      // We check for a key property like 'prompts' or 'menuPrompts' to verify existence.
      if (localStored.prompts || localStored.menuPrompts || localStored.apiUrl) {
        resolve(processSettings(localStored));
        return;
      }

      // Fallback: Try sync storage (old location) for migration
      chrome.storage.sync.get(STORAGE_KEY, (syncResult) => {
        const syncStored = (syncResult[STORAGE_KEY] ?? {}) as any;

        // If found in sync, migrate to local
        if (syncStored.prompts || syncStored.menuPrompts || syncStored.apiUrl) {
          console.log("JoyCaption: Migrating settings from sync to local storage.");
          const merged = processSettings(syncStored);
          // Save to local immediately
          saveSettings(merged).then(() => resolve(merged));
          return;
        }

        // If not found anywhere, use defaults
        resolve(processSettings({}));
      });
    });
  });
}

function processSettings(stored: any): JoyCaptionSettings {
  // Migration: If we have menuPrompts (Record) but no prompts (Array), convert it.
  let prompts = stored.prompts;
  if (!prompts && stored.menuPrompts) {
    prompts = Object.entries(stored.menuPrompts).map(([title, content]) => ({
      title,
      content
    }));
  }

  // If still no prompts (fresh install), use defaults.
  if (!prompts && !stored.menuPrompts) {
    prompts = [...DEFAULT_SETTINGS.prompts];
  }

  return {
    apiUrl: stored.apiUrl ?? DEFAULT_SETTINGS.apiUrl,
    apiKey: stored.apiKey ?? DEFAULT_SETTINGS.apiKey,
    modelId: stored.modelId ?? DEFAULT_SETTINGS.modelId,
    temperature: stored.temperature ?? DEFAULT_SETTINGS.temperature,
    topP: stored.topP ?? DEFAULT_SETTINGS.topP,
    presencePenalty: stored.presencePenalty ?? DEFAULT_SETTINGS.presencePenalty,
    prompts: prompts ?? [...DEFAULT_SETTINGS.prompts],
    defaultPromptKey: stored.defaultPromptKey ?? DEFAULT_SETTINGS.defaultPromptKey
  };
}

export function saveSettings(settings: JoyCaptionSettings): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(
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
