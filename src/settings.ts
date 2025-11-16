export const API_URL = "http://localhost:1234/api/v0";
export const API_KEY = "";
export const MODEL_ID = "llama-joycaption-beta-one-hf-llava-mmproj";
export const DEFAULT_MENU_ID = "joycaption-default";
export const ROOT_MENU_ID = "joycaption-root";
export const MENU_PROMPTS: Record<string, string> = {
  Descriptive: "Write a long descriptive caption for this image in a formal tone.",
  "Descriptive (Casual)": "Write a long descriptive caption for this image in a casual tone.",
  Straightforward: "Write a long straightforward caption for this image. Begin with the main subject and medium. Mention pivotal elements—people, objects, scenery—using confident, definite language. Focus on concrete details like color, shape, texture, and spatial relationships. Show how elements interact. Omit mood and speculative wording. If text is present, quote it exactly. Note any watermarks, signatures, or compression artifacts. Never mention what's absent, resolution, or unobservable details. Vary your sentence structure and keep the description concise, without starting with “This image is…” or similar phrasing.",
  "Stable Diffusion": "Output a very long stable diffusion prompt that is indistinguishable from a real stable diffusion prompt.",
  MidJourney: "Write a long MidJourney prompt for this image.",
  "Danbooru Tag List": "Generate only comma-separated Danbooru tags (lowercase_underscores). Strict order: `artist:`, `copyright:`, `character:`, `meta:`, then general tags. Include counts (1girl), appearance, clothing, accessories, pose, expression, actions, background. Use precise Danbooru syntax. No extra text. long length.",
  "e621 tag list": "Write a long comma-separated list of e621 tags in alphabetical order for this image. Start with the artist, copyright, character, species, meta, and lore tags (if any), prefixed by 'artist:', 'copyright:', 'character:', 'species:', 'meta:', and 'lore:'. Then all the general tags.",
  "Rule34 tag list": "Write a long comma-separated list of rule34 tags in alphabetical order for this image. Start with the artist, copyright, character, and meta tags (if any), prefixed by 'artist:', 'copyright:', 'character:', and 'meta:'. Then all the general tags.",
  "Booru-like tag list": "Write a long list of Booru-like tags for this image.",
  "Art Critic": "Analyze this image like an art critic would with information about its composition, style, symbolism, the use of color, light, any artistic movement it might belong to, etc. Keep it long.",
  "Product Listing": "Write a long caption for this image as though it were a product listing.",
  "Social Media Post": "Write a long caption for this image as if it were being used for a social media post."
};
export const DEFAULT_PROMPT_KEY: keyof typeof MENU_PROMPTS = "Stable Diffusion";
export const MENU_DEFAULT_PROMPT = MENU_PROMPTS[DEFAULT_PROMPT_KEY];