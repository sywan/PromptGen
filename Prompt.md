# PromptGen: Prompt

Build `PromptGen`, an application that generates dynamic system prompts for reverse-engineering academic papers into standalone educational tools.

## Core Architecture

1. **Vite React Application**:
   - The primary application should be built using Vite, React, TypeScript, and Tailwind CSS.
   - Run in the browser as a Single Page Application (SPA).

2. **UI & Design (Glassmorphism)**:
   - Apply a "hi-tech" Glassmorphism theme using Tailwind CSS (`backdrop-blur`, translucent panels with `bg-background/60`).
   - The color palette should include a slate background with neon accents (e.g., primary gradients, large blurred background blobs for a modern aesthetic).
   - Use a tight vertical grid layout to minimize whitespace, maintaining compactness.
   - **Header**: Must be sticky (`position: fixed`). Include a responsive, stretched hero banner image (`Logo_PG_hBanner2.png`) while maintaining its aspect ratio. Stack the text "PromptGen: Model Tree & HTML Engine" and "Reverse-engineer academic papers into standalone educational tools" vertically next to the banner.
   - Include a Light/Dark mode toggle (using `lucide-react` Sun/Moon icons) and a language toggle (`EN ⇄ 繁中`).

3. **Internationalization (i18n)**:
   - The UI must support English and Traditional Chinese (繁體中文).
   - Provide a language toggle in the header that seamlessly updates the entire form interface.

4. **Input Form (Left Panel)**:
   - **Task Type**: A dropdown defaulted to "Academic Article Review & Reverse Engineering" (other options like Codebase/Business are "Coming soon" and disabled).
   - **Build Mode**: A dropdown supporting "full", "html_only", and "project_only".
   - **Project Name & Subject**: Required text inputs with error state validation.
   - **Reference Files**: A drag-and-drop / click-to-upload area to attach PDFs.
   - **Reference URLs**: A textarea for URLs (one per line) with basic URL validation.
   - **Target Audience**: Checkboxes for `student`, `teacher`, `professor`, `pm`, `exec`, `engineer`. Support multi-selection.
   - **Language Selectors**: Primary and Secondary Language Selectors (8 languages supported). The secondary language must grey out and disable the language currently selected as primary.
   - **Advanced Settings**: A collapsible accordion (using `lucide-react` Chevron icons) containing text inputs for "Default Model" (placeholder: "e.g. Claude 3.5 Sonnet, GPT-4o"), "License Offline Blurb", "Build Step Pref", and "Baseline UX".

5. **Prompt Engine (`PromptGenerator.ts`)**:
   - This internal logic file exports `generatePrompt(input)`.
   - It maintains `AUDIENCE_PRESETS` mapping each audience preset to specific instructional sections, frameworks, extras, tones, UX hooks, and surface configurations.
   - **Hybrid Audiences**: It supports merging multiple audiences into a hybrid prompt (ordering matters).
   - **Output Prompt**: It generates a dense markdown prompt tailored for an LLM to build the final educational artifact (e.g., instructing the LLM to write a single-file HTML app, inline data, MathJax configuration, and Tailwind CDN settings).
   - **Edge Cases**: It gracefully handles empty Default Model fields ("Let the model decide"), maps local reference files with an `@` prefix while leaving web URLs raw, and correctly formats newline escape characters for prompt stringification.

6. **Output Box (Right Panel)**:
   - A read-only textarea displaying the generated prompt.
   - A faint background watermark using `Logo_PG_qThumbnail2.png` (`opacity-10 grayscale dark:invert`).
   - A "Copy to Clipboard" button that temporarily shows a checkmark when clicked.
   - If the form is not successfully filled out, display a centered placeholder hint: "Fill out the form and click Generate Prompt."
   - The version number `v1.0.0` should be placed in the bottom right corner outside of the prompt box.

7. **Cross-Platform Deployments (Capacitor & Chrome Extension)**:
   - The React app must be wrapped in **Capacitor** to natively support iOS and Android deployments.
     - Bundle ID: `com.biomig.promptgen`
     - Utilize `@capacitor/ios` and `@capacitor/android`.
   - The build output (`dist`) must include a `manifest.json` (Manifest V3) and a background service worker (`background.js`) to run as a **Full Page Chrome Extension**.
     - Behavior: When the extension icon is clicked in the Chrome toolbar, the background service worker creates a new tab pointing directly to `index.html`.

## Build & Sync Pipeline
To bundle the web assets and synchronize the changes out to the iOS, Android, and Extension targets, run:
```bash
npm run build && npx cap sync
```
