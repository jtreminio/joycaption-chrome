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
    temperature: 0.6,
    max_tokens: 512,
    stream: false
  });

  const choice = response.choices?.[0]?.message?.content;
  if (typeof choice !== "string") {
    console.error("JoyCaption: unexpected API response:", response);
    throw new Error("Unexpected API response format.");
  }

  return choice.trim();
}
