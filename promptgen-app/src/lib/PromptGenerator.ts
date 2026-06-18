export const AUDIENCE_PRESETS: Record<string, any> = {
  student: {
    audience: "general public / students self-learning the paper at home",
    sections: "what it is and why it matters in daily life · why it is superior to predecessors (detailed comparison) · step-by-step plain-English explanation of how it works · comprehensive strengths and limitations · plain-English metrics explained with context · real-world applications and impact · interactive games · flashcards · challenges and bright future",
    frameworks: "5W1H, SWOT",
    extras: "—",
    tone: "plain English with analogies, no jargon, friendly",
    ux: "animations, games, bright mode, EN ⇄ 繁中 toggle, flashcards, reveal-on-scroll",
    surface: "react-app/index.html (single-file React via CDN)",
  },
  teacher: {
    audience: "secondary or undergraduate instructors preparing a class on this paper",
    sections: "comprehensive learning objectives · detailed 45-min and 90-min lesson plans with timing · complete student worksheet with exercises · comprehensive answer key · clear assessment rubric · common misconceptions and how to address them · prerequisite check · slide-by-slide lecture outline · fully-developed in-class activity instructions · take-home assignment",
    frameworks: "Bloom's taxonomy, 5W1H, ADDIE/lesson-plan",
    extras: "slides/lecture_outline.md, worksheets/student_handout.md, worksheets/answer_key.md, assessment/rubric.md",
    tone: "pedagogical and scaffolded; include check-for-understanding prompts after each concept",
    ux: "printable mode, key-concept callouts, lesson timer, downloadable handouts, EN ⇄ 繁中 toggle",
    surface: "react-app/index.html plus a print-friendly variant",
  },
  professor: {
    audience: "researchers, PhD students, and paper reviewers running a reading group",
    sections: "detailed system architecture with complete equations · step-by-step math derivations and proofs · comprehensive ablation table mirroring the paper's findings · exhaustive related-work timeline and context · reproducibility checklist and setup guide · deep dive into open research questions · scholarly controversies, critiques, and limitations · BibTeX entry",
    frameworks: "standard ML paper structure (problem · method · theory · experiments · ablations · discussion)",
    extras: "notebooks/09_ablation.ipynb, notebooks/10_related_work.ipynb, references.bib",
    tone: "technical, dense, citation-heavy; no oversimplification",
    ux: "MathJax/KaTeX rendering, expandable proof boxes, citation hover cards, dark-mode for reading-group projection",
    surface: "react-app/index.html with MathJax loaded from CDN",
  },
  pm: {
    audience: "technical or product managers and founders deciding whether to build on this",
    sections: "comprehensive market context and industry trends · detailed competitor matrix and differentiation · exhaustive SWOT analysis · RACI matrix for implementation · build-vs-buy analysis and recommendation · in-depth TCO and ROI financial model · detailed risk register and mitigation strategies · quantified success metrics (KPIs) · phased rollout plan and roadmap · executive decision memo",
    frameworks: "SWOT, RACI, RICE prioritization, optional Porter's Five Forces",
    extras: "analysis/competitor_matrix.md, analysis/risk_register.md, analysis/tco_model.xlsx (use the xlsx skill)",
    tone: "business-first, quantified, action-oriented; every claim ties to a metric",
    ux: "comparison tables, decision tree, sensitivity sliders, exportable one-pager",
    surface: "react-app/index.html plus a printable decision memo",
  },
  engineer: {
    audience: "ML or software engineers shipping this into production",
    sections: "in-depth architecture and system design walkthrough · comprehensive dependencies, versions, and compatibility · strict hardware requirements and sizing · detailed latency, throughput, and performance benchmarks · robust integration patterns and APIs · step-by-step deployment guide · observability, metrics, and SLOs setup · comprehensive runbook · detailed troubleshooting matrix for common errors",
    frameworks: "4+1 architecture views, SLO/SLI, runbook template",
    extras: "docker/Dockerfile (placeholder), deployment/k8s.yaml (placeholder), notebooks/09_serve.ipynb, runbooks/oncall.md",
    tone: "terse, code-heavy, gotcha-aware; every claim has a code snippet or a config sample",
    ux: "copy-to-clipboard code blocks, env-detection snippets, latency dashboard mock, dark-mode by default",
    surface: "react-app/index.html plus runnable docker/k8s placeholders",
  },
  exec: {
    audience: "C-suite, VPs, or board members making a one-line investment call",
    sections: "comprehensive one-sentence TL;DR · deep strategic context and alignment · detailed opportunity sizing and TAM · strong competitive moat analysis · explicit investment ask and resource breakdown · traffic-light risk matrix and mitigations · explicit Go/No-Go decision points · clear vision of what success looks like in 90 / 180 / 365 days",
    frameworks: "SBAR, McKinsey pyramid (situation · complication · answer), three-bullet executive summary",
    extras: "exec/one_pager.md, exec/board_slide_outline.md",
    tone: "outcome-driven, minimal jargon, $-anchored; assume 90 seconds of attention",
    ux: "single-screen layout, no scrolling, large numerics, traffic-light risk colours",
    surface: "react-app/index.html sized as a 16:9 single-screen dashboard",
  }
};

export const BUILD_MODES: Record<string, string> = {
  full: "universal core + audience surface (notebooks, README, workflows, assets, react-app)",
  html_only: "just the audience surface (react-app/index.html), fully self-contained with inlined data",
  project_only: "universal core only — notebooks, README, workflows, assets; no react-app",
};

const _splitBy = (value: string, seps: string[]): string[] => {
  let parts = [value];
  for (const sep of seps) {
    parts = parts.flatMap(p => p.split(sep));
  }
  return parts.map(p => p.trim()).filter(p => p.length > 0);
};

const _dedup = (items: string[]): string[] => {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const it of items) {
    const k = it.toLowerCase();
    if (k && k !== "—" && !seen.has(k)) {
      seen.add(k);
      out.push(it);
    }
  }
  return out;
};

export const mergePresets = (names: string[]) => {
  if (names.length === 0) throw new Error("AUDIENCE_PRESET list cannot be empty");
  if (names.length === 1) return { preset: { ...AUDIENCE_PRESETS[names[0]] }, names };

  const chosen = names.map(n => AUDIENCE_PRESETS[n]);

  const sections = _dedup(chosen.flatMap(p => _splitBy(p.sections, [" · "])));
  const frameworks = _dedup(chosen.flatMap(p => _splitBy(p.frameworks, [", "])));
  const ux = _dedup(chosen.flatMap(p => _splitBy(p.ux, [", "])));
  const extrasRaw = chosen.filter(p => p.extras !== "—").flatMap(p => _splitBy(p.extras, [", "]));
  const extras = _dedup(extrasRaw);

  const audience = "HYBRID audience reading the same explainer — order matters; " +
    "section ordering should follow this priority list: " +
    names.map((n, i) => `(${i + 1}) [${n}] ${AUDIENCE_PRESETS[n].audience}`).join(" ; ");

  let surfaceStr = names.map(n => `[${n}] ${AUDIENCE_PRESETS[n].surface}`).join(" ; ");
  surfaceStr = "merge into one react-app/index.html that satisfies all listed personas — " + surfaceStr;

  const tones = names.map(n => `[${n}] ${AUDIENCE_PRESETS[n].tone}`).join(" || ");
  const tone = `hybrid tone — open the page in the tone of the first listed preset (${names[0]}), ` +
    `then shift tone per section to match the audience that section primarily serves. Component tones: ${tones}`;

  return {
    preset: {
      audience: audience,
      sections: sections.join(" · "),
      frameworks: frameworks.join(", "),
      extras: extras.length > 0 ? extras.join(", ") : "—",
      tone: tone,
      ux: ux.join(", "),
      surface: surfaceStr,
    },
    names
  };
};

export interface PromptInput {
  projectName: string;
  subject: string;
  paperPdfFiles: string[];
  paperPdfUrls: string[];
  buildMode: string;
  audiencePreset: string[];
  langA: string;
  langB: string;
  defaultModel: string;
  licenseOffline: string;
  buildStep: string;
  baselineUx: string;
  overrides: Record<string, string>;
}

export const generatePrompt = (input: PromptInput): string => {
  const {
    projectName,
    subject,
    paperPdfFiles,
    paperPdfUrls,
    buildMode,
    audiencePreset,
    langA,
    langB,
    defaultModel,
    licenseOffline,
    buildStep,
    baselineUx,
    overrides
  } = input;

  const { preset, names: presetNames } = mergePresets(audiencePreset);
  const mergedPreset = { ...preset, ...overrides };

  const langLine = langB ? `i18n with toggle between ${langA} and ${langB}` : `${langA} only`;
  const presetLabel = presetNames.length > 1 ? `[${presetNames.join(" + ")}]` : presetNames[0];

  const wantProject = ["full", "project_only"].includes(buildMode);
  const wantHtml = ["full", "html_only"].includes(buildMode);

  const blocks: string[] = [];
  blocks.push(`Build ${projectName} as the following bundle (BUILD_MODE = ${buildMode}, AUDIENCE = ${presetLabel}):\n`);

  if (wantProject) {
    blocks.push(`CODE
- Create the universal core as exactly these 8 runnable Jupyter notebooks under \`notebooks/\`:
  1. \`notebooks/01_setup.ipynb\` — pre-flight checks, project constants, offline/runtime assumptions
  2. \`notebooks/02_data.ipynb\` — placeholder data extraction/scaffold with zero external downloads
  3. \`notebooks/03_encoder.ipynb\` — minimal CPU encoder/tokenizer or feature builder
  4. \`notebooks/04_input_assembly.ipynb\` — model/input assembly and paper-specific tensor shapes
  5. \`notebooks/05_train.ipynb\` — tiny CPU-runnable training or optimization demo
  6. \`notebooks/06_inference.ipynb\` — inference walkthrough using placeholder inputs
  7. \`notebooks/07_eval.ipynb\` — evaluation metrics, sanity checks, and caveats
  8. \`notebooks/08_model_tree.ipynb\` — model/component tree and artifact map
- Each notebook must be valid \`.ipynb\` JSON, step-by-step, CPU-runnable in under a minute, and independent of external downloads
- Create \`workflows/workflows.ipynb\`, a combined orchestration notebook that runs the universal core notebooks and every audience-specific notebook extra in order. For the professor preset, it must run \`notebooks/01_setup.ipynb\` through \`notebooks/10_related_work.ipynb\` as one sequence.
- The workflow notebook must preflight required assets, parse referenced notebooks as JSON, run from the repo root so relative paths work, and tolerate future optional heavyweight cells whose complete reproduction may need GitHub, Hugging Face, or other external downloads
- runtime target: VS Code notebook / Node script / Python CLI / browser`);

    blocks.push(`DOCS
- README.md with: pre-flight check, env setup, install, first run, troubleshooting table
- A runnable mirror README.ipynb`);

    blocks.push(`VISUALS
- One overview diagram (SVG or Mermaid) that I can show at a meeting in 60 seconds
- \`workflows/network_of_workflows.html\`: an interactive workflows page with at least one user-driven element`);

    blocks.push(`ASSETS
- Include placeholder media so the demo runs with zero external downloads`);
  }

  if (wantHtml) {
    const inlineNote = buildMode === "html_only" 
      ? "\n- All data, placeholder images, equations, citations, demo numbers, and app content are INLINED into the single HTML file (BUILD_MODE = html_only). The file must open correctly by double-click / file:// with no local HTTP server, no build step, no fetch() of local files, and no separate CSS/JS/data/image assets. Exact-pinned CDN runtime libraries are acceptable only if the page still has a visible fallback message when a CDN is blocked; do not make python -m http.server the normal path." 
      : "";

    blocks.push(`USER-FACING SURFACE
- Primary surface: ${mergedPreset.surface}
- Audience: ${mergedPreset.audience}
- Subject of the explanation: ${subject}
- Required sections: ${mergedPreset.sections}
- Frameworks to use: ${mergedPreset.frameworks}
- Extra files to create alongside the core: ${mergedPreset.extras}
- Tone: ${mergedPreset.tone}
- UX hooks (baseline, always on): ${baselineUx}
- UX hooks (audience-specific): ${mergedPreset.ux}
- Languages: ${langLine}${inlineNote}`);

    blocks.push(`QUALITY GUARDRAILS (must-have for the React surface — do not skip)
- Detailed Content Elaboration: DO NOT output concise summaries, tiny blurbs, or sparse bullet points.
  The page is a serious teaching artifact, not a landing page. Assume the reader is learning
  this paper for the first time and needs enough context to retell the project afterward.
  Every required section must contain substantial, self-contained explanation: normally 3-6
  developed paragraphs or an equivalently rich mix of prose, tables, callouts, examples, and
  diagrams. For each major section include: (1) what the paper/project says, (2) why it matters,
  (3) how to interpret it for the target audience, (4) at least one concrete paper-specific
  detail, and (5) a limitation, caveat, or open question when relevant. For technical/math
  sections, include derivation intuition, variable definitions, and consequences of the formula.
  For hybrid audiences, layer the explanation: an approachable overview first, then a rigorous
  deep dive. Do not let bilingual mode become abbreviated translation; both languages need the
  same substantive coverage. If a detail is inferred rather than stated in the paper, label it
  as an inference or teaching analogy. Acceptance target: the primary-language narrative should
  be long-form and content-dense (roughly 250+ words per non-exec required section, and 400+
  words for architecture/math/experiment sections), unless the section is explicitly a compact
  dashboard for the exec preset.

- Cite the paper appropriately: The primary surface must include the full academic citation 
  details (authors, paper title, number, volume, journal, and year of publication) below the 
  authors' names. For professor preset, include a scholarly related-work timeline with citations 
  and a BibTeX entry; for other presets, include in-line citations and a "Further Reading" section 
  with links to the paper and related resources. For all presets, ensure that any direct quotes, 
  paraphrased ideas, or specific data points from the paper are clearly attributed to the original 
  source to maintain academic integrity and provide readers with pathways to explore the original 
  research in more depth.
- html_only one-click requirement: \`react-app/index.html\` must be a complete, self-contained
  artifact that works from disk when opened with \`file://\` or by double-clicking. Do not rely on
  Vite/Next/dev-server behavior, module imports that browsers reject from file://, local JSON
  files, local image paths, service workers, or runtime downloads of project assets. Inline CSS,
  inline JS, inline SVG/data-URI images, inline demo data, and inline i18n dictionaries. If using
  React/Babel/MathJax from CDN, pin exact versions and write the page so CDN failure produces a
  readable diagnostic instead of a blank page.

- Tailwind via CDN: immediately after \`<script src="https://cdn.tailwindcss.com"></script>\`
  set \`tailwind.config = { darkMode: 'class' };\`. The CDN default is \`'media'\`, which
  follows the OS — any in-page dark-mode toggle is a silent no-op on a light-mode
  system without this override.
- MathJax setup: load MathJax v3 with an explicit config before the MathJax script. Configure
  TeX delimiters for inline math (\`\\(...\\)\`, \`$...\$\`) and display math (\`\\[...\\]\`, \`$$...$$\`),
  enable \`processEscapes\`, and use SVG output with a file://-safe font cache setting. The page
  must typeset equations in both languages and after every UI state change that swaps content.
- Inline math layout: Tailwind's preflight sets \`svg { display: block }\`, which
  forces every MathJax inline-SVG onto its own line. Add this CSS:
    mjx-container { display: inline-block; vertical-align: baseline; }
    mjx-container svg { display: inline; vertical-align: baseline; }
    mjx-container[display="true"] { display: block; text-align: center; margin: 1em 0; }
    mjx-container[display="true"] svg { display: inline-block; }
- MathJax lifecycle: trigger typesetting on initial mount AND on every language
  switch, with a retry loop in case MathJax loads after the React tree. Before
  re-typesetting, call \`MathJax.typesetClear()\` when available — otherwise stale equations from
  the previous language linger on top of the new paragraph and the page looks
  bilingually glitched.
- \`<script type="text/babel">\`: omit \`data-presets\` entirely. The default already
  enables JSX; explicit \`"env,react"\` fails on @babel/standalone builds that
  don't ship \`env\` as a registered preset, producing a silent compile failure.
- localStorage: wrap every \`getItem\` / \`setItem\` in try/catch. Some browsers
  block localStorage on \`file://\` pages, and the unhandled throw kills the
  React mount with a white screen and no visible error.
- Pin CDN versions: use exact patch numbers for React, ReactDOM, and
  @babel/standalone — never \`@latest\` or bare-major (\`@18\`). A minor release
  on the CDN can silently break a page that was working yesterday.
- Math QA acceptance: after rendering, there must be no visible raw LaTeX delimiters such as
  \`\\(\`, \`\\[\`, \`$$\`, no \`Math Processing Error\`, no equations pushed onto separate lines unless
  they are intentionally display equations, and no overlap between equation SVGs and prose.
- When writing LaTeX formulas inside React JSX, always wrap the equations in 
  Javascript string literals (e.g., {\`$$ \\frac{a}{b} $$\`}). Do not place raw 
  backslashes directly in JSX text nodes, as Babel Standalone will crash trying 
  to parse them as Unicode escapes.
- React does not export an ErrorBoundary component natively. If you need an 
  Error Boundary, write a custom class component. Do not attempt to destructure 
  ErrorBoundary from the React object.
- Visible error overlay: install \`window.addEventListener('error', …)\` that
  writes the message + source location to a bottom-of-page red panel, and
  wrap \`createRoot().render\` in try/catch that prints the stack to \`#root\`
  on failure. White screens lie; visible errors are debuggable.
- Initial \`#root\` content: ship a static "Loading …" stub inside \`#root\` so
  a CDN block or script error shows a visible diagnostic. Do not present a local
  HTTP server as the normal solution; the intended use is double-clicking index.html.`);
  }

  if (!wantHtml && buildMode === "project_only") {
    blocks.push(`NOTE
- BUILD_MODE = project_only — do NOT create a react-app/ folder or any audience-facing
  HTML explainer. Stop at the universal technical core.`);
  }

  blocks.push(`CONSTRAINTS
- Default model / dataset / SKU: ${defaultModel || 'Let the model decide'}
- License / privacy / offline: ${licenseOffline}
- Single-file vs build step: ${buildStep}`);

  blocks.push(`VERIFICATION
- At the end, list every file you created with its line count, and run a structural
  sanity check (JSON validity, HTML tag balance, i18n key parity if applicable).
- For full/project_only builds, explicitly verify that all 8 universal core notebooks
  (\`01_setup\` through \`08_model_tree\`) exist under \`notebooks/\`, parse as JSON, and are
  runnable without network downloads or heavyweight model checkpoints.
- Explicitly verify that \`workflows/workflows.ipynb\` exists, parses as JSON, includes all
  universal notebooks plus audience-specific notebook extras (for professor: \`01\` through \`10\`),
  and can complete its asset/preflight test run. A later complete scientific reproduction may
  require external downloads from GitHub, Hugging Face, or other repositories.
- For html builds, explicitly verify and report: (1) \`react-app/index.html\` opens from disk
  via file:// / double-click without a local server, (2) no local external assets are required,
  (3) every required section has substantial audience-appropriate content, and (4) math renders
  as formatted equations with no visible raw LaTeX delimiters or MathJax errors.`);

  const filesList = paperPdfFiles.map(ref => `@${ref}`);
  const allRefs = [...filesList, ...paperPdfUrls].join("\n");

  blocks.push(`EXAMPLE PROMPT
Please refer to "Prompt.md" I used to create a similar project.

${allRefs}`);

  return blocks.join("\n\n");
};
