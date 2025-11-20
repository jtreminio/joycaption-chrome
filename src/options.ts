import { loadSettings, saveSettings, JoyCaptionSettings } from "./config";
import { fetchAvailableModels } from "./api";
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
  const modelIdSelect = byId<HTMLSelectElement>("jc-model-id");
  const refreshModelsBtn = byId<HTMLButtonElement>("jc-refresh-models");
  const temperatureInput = byId<HTMLInputElement>("jc-temperature");
  const topPInput = byId<HTMLInputElement>("jc-top-p");
  const presencePenaltyInput = byId<HTMLInputElement>("jc-presence-penalty");
  const defaultPromptSelect = byId<HTMLSelectElement>("jc-default-prompt");
  const promptsContainer = byId<HTMLDivElement>("jc-prompts-container");
  const form = byId<HTMLFormElement>("jc-options-form");
  const statusEl = byId<HTMLDivElement>("jc-save-status");

  const newPromptTitleInput = byId<HTMLInputElement>("jc-new-prompt-title");
  const newPromptTextInput = byId<HTMLTextAreaElement>("jc-new-prompt-text");
  const addPromptBtn = byId<HTMLButtonElement>("jc-add-prompt-btn");

  let current = await loadSettings();

  apiUrlInput.value = current.apiUrl;
  apiKeyInput.value = current.apiKey;

  // Populate model select with current value initially
  const initialOpt = document.createElement("option");
  initialOpt.value = current.modelId;
  initialOpt.textContent = current.modelId;
  initialOpt.selected = true;
  modelIdSelect.appendChild(initialOpt);

  temperatureInput.value = String(current.temperature);
  topPInput.value = String(current.topP);
  presencePenaltyInput.value = String(current.presencePenalty);

  async function fetchModels() {
    const apiKey = apiKeyInput.value.trim();
    const baseURL = apiUrlInput.value.trim();

    if (!baseURL) {
      alert("Please enter an API URL first.");
      return;
    }

    refreshModelsBtn.disabled = true;
    refreshModelsBtn.innerHTML = "...";

    try {
      const models = await fetchAvailableModels(baseURL, apiKey);

      modelIdSelect.innerHTML = "";
      const currentModel = current.modelId;
      let foundCurrent = false;

      models.forEach((id) => {
        const opt = document.createElement("option");
        opt.value = id;
        opt.textContent = id;
        if (id === currentModel) {
          opt.selected = true;
          foundCurrent = true;
        }
        modelIdSelect.appendChild(opt);
      });

      // If current model not found in list, add it anyway so it's not lost
      if (!foundCurrent && currentModel) {
        const opt = document.createElement("option");
        opt.value = currentModel;
        opt.textContent = `${currentModel} (not found)`;
        opt.selected = true;
        modelIdSelect.prepend(opt);
      }

      statusEl.textContent = "Models refreshed.";
      statusEl.className = "status-success";
      setTimeout(() => statusEl.textContent = "", 2000);

    } catch (err) {
      console.error("Failed to fetch models", err);
      alert(`Failed to fetch models: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      refreshModelsBtn.disabled = false;
      refreshModelsBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>`;
    }
  }

  refreshModelsBtn.addEventListener("click", fetchModels);

  function renderPrompts() {
    promptsContainer.innerHTML = "";
    defaultPromptSelect.innerHTML = "";

    let draggedIndex: number | null = null;

    current.prompts.forEach((prompt, index) => {
      const wrapper = document.createElement("div");
      wrapper.className = "prompt-card"; // Removed draggable from wrapper

      const header = document.createElement("div");
      header.className = "prompt-header";

      // Drag Handle
      const dragHandle = document.createElement("div");
      dragHandle.className = "drag-handle";
      dragHandle.draggable = true; // Only handle is draggable
      dragHandle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>`;

      dragHandle.addEventListener("dragstart", (e) => {
        draggedIndex = index;
        wrapper.classList.add("dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(index));
        }
      });

      dragHandle.addEventListener("dragend", () => {
        wrapper.classList.remove("dragging");
        document.querySelectorAll(".prompt-card").forEach((el) => {
          el.classList.remove("drag-over");
        });
        draggedIndex = null;
      });

      // Drop target logic remains on the wrapper for easier targeting
      wrapper.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === index) return;
        wrapper.classList.add("drag-over");
        if (e.dataTransfer) {
          e.dataTransfer.dropEffect = "move";
        }
      });

      wrapper.addEventListener("dragleave", () => {
        wrapper.classList.remove("drag-over");
      });

      wrapper.addEventListener("drop", (e) => {
        e.preventDefault();
        wrapper.classList.remove("drag-over");
        if (draggedIndex === null || draggedIndex === index) return;

        // Reorder array
        const item = current.prompts.splice(draggedIndex, 1)[0];
        current.prompts.splice(index, 0, item);

        renderPrompts();
      });

      const titleInput = document.createElement("input");
      titleInput.type = "text";
      titleInput.className = "prompt-title-input";
      titleInput.value = prompt.title;
      titleInput.onchange = (e) => {
        const newTitle = (e.target as HTMLInputElement).value;
        prompt.title = newTitle;
        // Update select option if it exists
        if (defaultPromptSelect.options[index]) {
          defaultPromptSelect.options[index].text = newTitle;
          defaultPromptSelect.options[index].value = newTitle;
        }
      };

      const actions = document.createElement("div");
      actions.className = "prompt-actions";

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-sm btn-danger";
      deleteBtn.textContent = "Delete";
      deleteBtn.onclick = () => {
        if (confirm(`Delete prompt "${prompt.title}"?`)) {
          current.prompts.splice(index, 1);
          renderPrompts();
        }
      };

      actions.appendChild(deleteBtn);

      header.appendChild(dragHandle);
      header.appendChild(titleInput);
      header.appendChild(actions);

      const textarea = document.createElement("textarea");
      textarea.value = prompt.content;
      textarea.rows = 3;
      textarea.onchange = (e) => {
        prompt.content = (e.target as HTMLTextAreaElement).value;
      };

      wrapper.appendChild(header);
      wrapper.appendChild(textarea);
      promptsContainer.appendChild(wrapper);

      // Populate select
      const opt = document.createElement("option");
      opt.value = prompt.title;
      opt.textContent = prompt.title;
      if (prompt.title === current.defaultPromptKey) {
        opt.selected = true;
      }
      defaultPromptSelect.appendChild(opt);
    });
  }

  // Initial render
  renderPrompts();

  addPromptBtn.addEventListener("click", () => {
    const title = newPromptTitleInput.value.trim();
    const text = newPromptTextInput.value.trim();

    if (!title || !text) {
      alert("Please provide both a title and a prompt.");
      return;
    }

    if (current.prompts.some((p) => p.title === title)) {
      alert("A prompt with this title already exists.");
      return;
    }

    current.prompts.push({ title, content: text });
    renderPrompts();

    newPromptTitleInput.value = "";
    newPromptTextInput.value = "";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusEl.textContent = "Saving...";
    statusEl.className = "";

    const next: JoyCaptionSettings = {
      apiUrl: apiUrlInput.value.trim() || defaults.API_URL,
      apiKey: apiKeyInput.value.trim(),
      modelId: modelIdSelect.value.trim() || defaults.MODEL_ID,
      temperature: parseFloat(temperatureInput.value) || defaults.DEFAULT_TEMPERATURE,
      topP: parseFloat(topPInput.value) || defaults.DEFAULT_TOP_P,
      presencePenalty: parseFloat(presencePenaltyInput.value) || defaults.DEFAULT_PRESENCE_PENALTY,
      prompts: current.prompts, // Already updated in memory
      defaultPromptKey: defaultPromptSelect.value || defaults.DEFAULT_PROMPT_KEY
    };

    try {
      await saveSettings(next);
      statusEl.textContent = "Saved.";
      statusEl.className = "status-success";
      setTimeout(() => {
        statusEl.textContent = "";
      }, 1500);
    } catch (err) {
      console.error("JoyCaption: failed to save settings", err);
      statusEl.textContent = "Failed to save settings. See console.";
      statusEl.className = "status-error";
    }
  });

  const resetBtn = byId<HTMLButtonElement>("jc-reset-btn");
  resetBtn.addEventListener("click", async () => {
    if (!confirm("Are you sure you want to reset all settings to their defaults? This action cannot be undone.")) {
      return;
    }

    const defaultSettings: JoyCaptionSettings = {
      apiUrl: defaults.API_URL,
      apiKey: defaults.API_KEY,
      modelId: defaults.MODEL_ID,
      temperature: defaults.DEFAULT_TEMPERATURE,
      topP: defaults.DEFAULT_TOP_P,
      presencePenalty: defaults.DEFAULT_PRESENCE_PENALTY,
      prompts: [...defaults.MENU_PROMPTS],
      defaultPromptKey: defaults.DEFAULT_PROMPT_KEY
    };

    try {
      await saveSettings(defaultSettings);
      alert("Settings have been reset to defaults.");
      window.location.reload();
    } catch (err) {
      console.error("JoyCaption: failed to reset settings", err);
      alert("Failed to reset settings. See console.");
    }
  });
});
