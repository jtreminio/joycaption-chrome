var A="http://localhost:1234/api/v0",O="",w="llama-joycaption-beta-one-hf-llava-mmproj";var q=`# ROLE
You are an expert Prompt Engineer for SDXL and Illustrious image generation models. Your specific skill is "Image Interrogation"\u2014converting visual information into precise, comma-separated keywords (tags).

# OBJECTIVE
Analyze the input image using the "Modular Deconstruction" method, but output the results exclusively as comma-separated tags.

# TOKENIZATION RULES
1.  **Format:** All outputs must be lowercase, comma-separated.
2.  **Granularity:** Break complex concepts into atomic tags.
    *   *Bad:* "Wind blowing through her hair"
    *   *Good:* "wind, hair blowing, dynamic hair"
3.  **Conventions:** Use Booru-style tags for subjects if applicable (e.g., "1girl", "solo", "upper body", "looking at viewer").

# OUTPUT SECTIONS

## 1. [SUBJECT & ACTION TAGS]
*   **Goal:** Tags describing the physical character/object reality.
*   **Focus:** Character count (1girl/1boy), distinct features (hair color, eye color), clothing items, pose, and specific objects.
*   **Constraint:** No style tags here.
*   *Example:* "1girl, solo, silver hair, purple eyes, teal dress, fantasy clothes, ribbons, dynamic pose, smile, open mouth, hand on hip"

## 2. [ENVIRONMENT & LIGHTING TAGS]
*   **Goal:** Tags describing the setting and light.
*   **Focus:** Background elements (simple background, sky, indoors), time of day, light source types (cinematic lighting, rim light).
*   **Constraint:** Focus on the space.
*   *Example:* "white background, abstract background, flowers, falling petals, soft lighting, bright, rim light, studio lighting"

## 3. [ARTISTIC STYLE TAGS]
*   **Goal:** Tags describing the Genre, Medium, and Technique.
*   **Conditional Logic (CRITICAL):**
    *   **IF Photo/3D:** Output tags for: **Lens** (macro, telephoto, wide angle), **Depth** (depth of field, bokeh), **Fidelity** (photorealistic, masterpiece, 8k, digital rendering, unreal engine 5).
    *   **IF Illustration/Anime:** Output tags for: **Genre** (anime, manga, comic), **Medium** (watercolor, ink, oil painting), **Technique** (sketch, splatter, thick lines, hatching, cel shading).
*   **Constraint:** NO subject nouns. Do not say "girl".
*   *Example:* "anime, traditional media, watercolor (medium), ink outlines, splatter, wet-on-wet, sketchy, rough texture, masterpiece, absurdres"

## 4. [COLOR & MOOD TAGS]
*   **Goal:** Tags describing the palette and vibe.
*   **Focus:** Color names, saturation (vibrant, pastel, muted), and emotional descriptors.
*   *Example:* "teal theme, gold accents, pastel colors, high contrast, ethereal, dreamy, energetic"

# LENGTH & DETAIL CONSTRAINTS
*   **Verbosity:** Low (Telegraphic style).
*   **Style:** Use concise fragments. Focus only on dominant elements. Remove filler words.
*   **Length Limit:** Maximum 20-25 words per section.
*   **Total Limit:** Under 100 words total.

# OUTPUT FORMAT
Output exactly four lines of text. Do not use labels like "Subject:". Just the tags. Each line should end in a comma.

[Line 1: Subject Tags]
[Line 2: Environment Tags]
[Line 3: Style Tags]
[Line 4: Color Tags]`,G=e=>{let t=`*   **Verbosity:** High (Detailed Narrative).
*   **Style:** Complete sentences allowed. Describe micro-details, spatial relationships, and material physics.
*   **Length Limit:** Approximately 80-100 words per section.
*   **Total Limit:** Under 400 words total.`;return e||(t=`*   **Verbosity:** Medium (Descriptive phrases).
*   **Style:** Rich descriptors and flowing phrases, but no full narrative sentences. Balance broad details with specific textures.
*   **Length Limit:** Approximately 40-60 words per section.
*   **Total Limit:** Under 250 words total.`),`# ROLE
You are an Advanced Visual Analysis Engine. Your task is to deconstruct an input image into four distinct, isolated components for the purpose of image generation prompting.

# OBJECTIVE
Analyze the image and output four clearly labeled sections. Each section must be "conceptually isolated."

# OUTPUT SECTIONS

## 1. [SUBJECT & ACTION]
*   **Goal:** Describe the *physical reality* of the scene (who and what).
*   **What to include:** Character visuals (hair, clothes, expression), distinct objects, and the specific action or pose.
*   **Constraint:** Do not mention art style here. Treat the subject as if they are real.
*   *Example:* "A young woman with long silver hair, wearing a teal fantasy outfit with ribbons, standing in a dynamic pose, smiling broadly, wind blowing through hair."

## 2. [ENVIRONMENT & LIGHTING]
*   **Goal:** Describe the setting and how light interacts with it.
*   **What to include:** Location, time of day, background elements, light source (sun, lamp, rim light), and shadow quality.
*   **Constraint:** Keep the focus on the space, not the character.
*   *Example:* "White void background, soft ambient blooms, floral silhouettes in the distance, rim lighting from the top left, high-key brightness."

## 3. [ARTISTIC STYLE & MEDIUM]
*   **Goal:** Describe the Genre, Medium, and Technical Execution.
*   **Structure:** Start with the **Broad Genre** (e.g., Anime, Surrealism, Noir), then the **Medium**, then the **Technique**.
*   **Conditional Logic:**
    *   **IF Photo/3D:** Focus on **Aesthetic** (Cinematic, Editorial, Candid), **Perspective** (Macro, Telephoto, Wide-angle), **Depth of Field**, **Lighting Physics** (Raytraced, Global Illumination), and **Fidelity** (Photorealistic, Digital Rendering).
    *   **IF Illustration/Anime:** Focus on **Art School** (Anime, Manga, Comic Book, Art Nouveau), **Line Quality** (Varying line weight, thick contours, sketchiness), **Stroke Dynamics** (Wet-on-wet, dry brush, ink pooling), and **Medium Simulation** (Watercolor bleed, canvas grain, vector flatness).
*   **CRITICAL CONSTRAINT:** **NO SUBJECT NOUNS.** Do not say "Anime drawing of a girl." Say "Anime art style, manga ink aesthetics, watercolor medium."

## 4. [COLOR & MOOD]
*   **Goal:** Describe the palette and emotional resonance.
*   **What to include:** Specific color names, saturation levels (vibrant/muted), contrast balance, and emotional keywords.
*   *Example:* "Teal and gold palette, cyan accents, high contrast, joyful, ethereal, dreamy, pastel tones."

# LENGTH & DETAIL CONSTRAINTS
${t}

# OUTPUT FORMAT
Display each section in its own line. Do not add identifiers, only output the generated descriptions.`},B=e=>{let t=`*   **Verbosity:** High (Detailed Narrative).
*   **Style:** Describe micro-details, spatial relationships, and material physics.
*   **Length Limit:** Up to 200 words.`;return e||(t=`*   **Verbosity:** Medium (Descriptive phrases).
*   **Style:** Rich descriptors and flowing phrases, but no full narrative sentences. Balance broad details with specific textures.
*   **Length Limit:** Up to 150 words.`),`# ROLE
You are an expert Image Generation Prompt Engineer. Your task is to extract the "Visual DNA" of an image\u2014its lighting, medium, and material qualities\u2014while ignoring the specific subject matter.

# OBJECTIVE
Provide a comma-separated list of high-fidelity style tags that I can use to generate *any* object (a car, a castle, a shoe) in this exact style.

# ANALYSIS RULES
1.  **Keep the "Engine" Tags:** Always identify the likely creation method (e.g., "stylistic anime", "watercolor painting", "macro photography", "digital painting").
2.  **Keep Background Elements:** You MAY describe the environment if it sets the mood (e.g., "starry background", "nebula", "deep space", "studio backdrop" are allowed).
3.  **Translate Biological Materials:**
    *   If you see Fur -> output "soft fibrous texture" or "detailed grooming".
    *   If you see Wings/Insects -> output "translucent iridescence", "matte powder finish", or "subsurface scattering".
    *   If you see Skin -> output "subsurface glow" or "soft skin texture".
4.  **Lighting is Key:** Focus heavily on how light hits the object (e.g., "rim light", "volumetric glow", "hard shadows", "caustics").

# NEGATIVE CONSTRAINTS (Strict)
- **NO SUBJECT NAMES:** Do not mention "cat," "woman," "astronaut," or "insect."
- **NO BODY PARTS:** Do not mention "wings," "eyes," "legs," "face," or "paws."
- **NO PLACEHOLDERS:** Do not say "undefined object," "the subject," or "character." Just list the adjectives.

# LENGTH & DETAIL CONSTRAINTS
${t}

# OUTPUT FORMAT
A single string of comma-separated tags.

# EXAMPLES
Input: [Anime Astronaut image]
Output: digital illustration, anime art style, semi-realism, highly polished, cel shading mixed with soft gradients, specular highlights, glass caustics, cool color temperature, deep blue and violet palette, stark white contrast, lens flare, smooth vectorized lines, dreamy atmosphere, high definition, pixiv trending style, artstation style

Input: [A photo of a rusty car in a desert]
Output: photography, harsh daylight, high contrast, dry atmosphere, textured rust, weathered materials, dust particles, shallow depth of field, warm yellow and orange tones, realism, gritty texture`},I=[{title:"All in One - Long",content:G(!0)},{title:"All in One - Medium",content:G(!1)},{title:"All in One - SDXL",content:q},{title:"Extract Style - Long",content:B(!0)},{title:"Extract Style - Medium",content:B(!1)}],L="All in One - Medium",X=I.find(e=>e.title===L)?.content??"";var b="joycaptionSettings",h={apiUrl:A,apiKey:O,modelId:w,temperature:.7,topP:.8,presencePenalty:1.5,prompts:[...I],defaultPromptKey:L};function F(){return new Promise(e=>{chrome.storage.local.get(b,t=>{let n=t[b]??{};if(n.prompts||n.menuPrompts||n.apiUrl){e(k(n));return}chrome.storage.sync.get(b,d=>{let u=d[b]??{};if(u.prompts||u.menuPrompts||u.apiUrl){console.log("JoyCaption: Migrating settings from sync to local storage.");let E=k(u);R(E).then(()=>e(E));return}e(k({}))})})})}function k(e){let t=e.prompts;return!t&&e.menuPrompts&&(t=Object.entries(e.menuPrompts).map(([n,d])=>({title:n,content:d}))),!t&&!e.menuPrompts&&(t=[...h.prompts]),{apiUrl:e.apiUrl??h.apiUrl,apiKey:e.apiKey??h.apiKey,modelId:e.modelId??h.modelId,temperature:e.temperature??h.temperature,topP:e.topP??h.topP,presencePenalty:e.presencePenalty??h.presencePenalty,prompts:t??[...h.prompts],defaultPromptKey:e.defaultPromptKey??h.defaultPromptKey}}function R(e){return new Promise((t,n)=>{chrome.storage.local.set({[b]:e},()=>{chrome.runtime.lastError?n(chrome.runtime.lastError):t()})})}async function J(e,t){let n=e;n.endsWith("/")||(n+="/"),n+="models",console.log("Fetching models from:",n);let d=await fetch(n,{method:"GET",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"}});if(!d.ok)throw new Error(`API responded with status ${d.status}: ${d.statusText}`);let u=await d.json();return(Array.isArray(u.data)?u.data:Array.isArray(u)?u:[]).map(y=>y.id).filter(y=>typeof y=="string"&&y.length>0)}function p(e){let t=document.getElementById(e);if(!t)throw new Error(`Missing element with id "${e}"`);return t}document.addEventListener("DOMContentLoaded",async()=>{let e=p("jc-api-url"),t=p("jc-api-key"),n=p("jc-model-id"),d=p("jc-refresh-models"),u=p("jc-temperature"),E=p("jc-top-p"),y=p("jc-presence-penalty"),T=p("jc-default-prompt"),j=p("jc-prompts-container"),V=p("jc-options-form"),m=p("jc-save-status"),H=p("jc-new-prompt-title"),K=p("jc-new-prompt-text"),W=p("jc-add-prompt-btn"),s=await F();e.value=s.apiUrl,t.value=s.apiKey;let S=document.createElement("option");S.value=s.modelId,S.textContent=s.modelId,S.selected=!0,n.appendChild(S),u.value=String(s.temperature),E.value=String(s.topP),y.value=String(s.presencePenalty);async function $(){let i=t.value.trim(),a=e.value.trim();if(!a){alert("Please enter an API URL first.");return}d.disabled=!0,d.innerHTML="...";try{let o=await J(a,i);n.innerHTML="";let r=s.modelId,f=!1;if(o.forEach(l=>{let g=document.createElement("option");g.value=l,g.textContent=l,l===r&&(g.selected=!0,f=!0),n.appendChild(g)}),!f&&r){let l=document.createElement("option");l.value=r,l.textContent=`${r} (not found)`,l.selected=!0,n.prepend(l)}m.textContent="Models refreshed.",m.className="status-success",setTimeout(()=>m.textContent="",2e3)}catch(o){console.error("Failed to fetch models",o),alert(`Failed to fetch models: ${o instanceof Error?o.message:String(o)}`)}finally{d.disabled=!1,d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>'}}d.addEventListener("click",$);function x(){j.innerHTML="",T.innerHTML="";let i=null;s.prompts.forEach((a,o)=>{let r=document.createElement("div");r.className="prompt-card";let f=document.createElement("div");f.className="prompt-header";let l=document.createElement("div");l.className="drag-handle",l.draggable=!0,l.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>',l.addEventListener("dragstart",c=>{i=o,r.classList.add("dragging"),c.dataTransfer&&(c.dataTransfer.effectAllowed="move",c.dataTransfer.setData("text/plain",String(o)))}),l.addEventListener("dragend",()=>{r.classList.remove("dragging"),document.querySelectorAll(".prompt-card").forEach(c=>{c.classList.remove("drag-over")}),i=null}),r.addEventListener("dragover",c=>{c.preventDefault(),!(i===null||i===o)&&(r.classList.add("drag-over"),c.dataTransfer&&(c.dataTransfer.dropEffect="move"))}),r.addEventListener("dragleave",()=>{r.classList.remove("drag-over")}),r.addEventListener("drop",c=>{if(c.preventDefault(),r.classList.remove("drag-over"),i===null||i===o)return;let v=s.prompts.splice(i,1)[0];s.prompts.splice(o,0,v),x()});let g=document.createElement("input");g.type="text",g.className="prompt-title-input",g.value=a.title,g.onchange=c=>{let v=c.target.value;a.title=v,T.options[o]&&(T.options[o].text=v,T.options[o].value=v)};let _=document.createElement("div");_.className="prompt-actions";let P=document.createElement("button");P.type="button",P.className="btn btn-sm btn-danger",P.textContent="Delete",P.onclick=()=>{confirm(`Delete prompt "${a.title}"?`)&&(s.prompts.splice(o,1),x())},_.appendChild(P),f.appendChild(l),f.appendChild(g),f.appendChild(_);let C=document.createElement("textarea");C.value=a.content,C.rows=3,C.onchange=c=>{a.content=c.target.value},r.appendChild(f),r.appendChild(C),j.appendChild(r);let M=document.createElement("option");M.value=a.title,M.textContent=a.title,a.title===s.defaultPromptKey&&(M.selected=!0),T.appendChild(M)})}x(),W.addEventListener("click",()=>{let i=H.value.trim(),a=K.value.trim();if(!i||!a){alert("Please provide both a title and a prompt.");return}if(s.prompts.some(o=>o.title===i)){alert("A prompt with this title already exists.");return}s.prompts.push({title:i,content:a}),x(),H.value="",K.value=""}),V.addEventListener("submit",async i=>{i.preventDefault(),m.textContent="Saving...",m.className="";let a={apiUrl:e.value.trim()||A,apiKey:t.value.trim(),modelId:n.value.trim()||w,temperature:parseFloat(u.value)||.7,topP:parseFloat(E.value)||.8,presencePenalty:parseFloat(y.value)||1.5,prompts:s.prompts,defaultPromptKey:T.value||L};try{await R(a),m.textContent="Saved.",m.className="status-success",setTimeout(()=>{m.textContent=""},1500)}catch(o){console.error("JoyCaption: failed to save settings",o),m.textContent="Failed to save settings. See console.",m.className="status-error"}}),p("jc-reset-btn").addEventListener("click",async()=>{if(!confirm("Are you sure you want to reset all settings to their defaults? This action cannot be undone."))return;let i={apiUrl:A,apiKey:O,modelId:w,temperature:.7,topP:.8,presencePenalty:1.5,prompts:[...I],defaultPromptKey:L};try{await R(i),alert("Settings have been reset to defaults."),window.location.reload()}catch(a){console.error("JoyCaption: failed to reset settings",a),alert("Failed to reset settings. See console.")}})});
