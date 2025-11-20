import OpenAI from "openai";
import { loadSettings } from "./config";

export async function generateCaptionForImage(
  imageDataUrl: string,
  promptText: string
): Promise<string> {
  const settings = await loadSettings();

  const client = new OpenAI({
    apiKey: settings.apiKey,
    baseURL: settings.apiUrl
  });

  const response = await client.chat.completions.create({
    model: settings.modelId,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: promptText
          },
          {
            type: "image_url",
            image_url: {
              url: imageDataUrl
            }
          }
        ]
      }
    ],
    temperature: settings.temperature,
    top_p: settings.topP,
    presence_penalty: settings.presencePenalty,
    stream: false
  });

  const choice = response.choices?.[0]?.message?.content;
  if (typeof choice !== "string") {
    console.error("JoyCaption: unexpected API response:", response);
    throw new Error("Unexpected API response format.");
  }

  return choice.trim();
}

export async function fetchAvailableModels(
  apiUrl: string,
  apiKey: string
): Promise<string[]> {
  let url = apiUrl;
  if (!url.endsWith("/")) {
    url += "/";
  }
  url += "models";

  console.log("Fetching models from:", url);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`API responded with status ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  const models = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);

  return models
    .map((m: any) => m.id)
    .filter((id: any) => typeof id === "string" && id.length > 0);
}
