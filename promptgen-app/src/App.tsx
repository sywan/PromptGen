import { useState, useEffect, useRef } from 'react';
import { generatePrompt, AUDIENCE_PRESETS, BUILD_MODES } from './lib/PromptGenerator';
import { Moon, Sun, Copy, Check, UploadCloud, X, Globe, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from './lib/utils';
import hBanner from './assets/Logo_PG_hBanner2.png';
import qThumb2 from './assets/Logo_PG_qThumbnail2.png';

const LANGUAGES = [
  "English",
  "繁體中文",
  "简体中文",
  "日本語",
  "한국어",
  "Español",
  "Français",
  "Deutsch"
];

const TRANSLATIONS = {
  en: {
    title: "PromptGen: Model Tree & HTML Engine",
    subtitle: "Reverse-engineer academic papers into standalone educational tools",
    taskType: "Task Type",
    taskType_academic: "Academic Article Review & Reverse Engineering",
    taskType_codebase: "Codebase Analysis",
    taskType_business: "Business Report Generation",
    projectName: "Project Name",
    subject: "Subject",
    referenceFiles: "Reference Files",
    dragDrop: "Drag & drop files here or click to browse",
    referenceUrls: "Reference URLs",
    urlsPlaceholder: "Paste URLs here (one per line)",
    audience: "Target Audience",
    audienceNote: "Note: Be conservative when selecting multiple audiences to avoid conflicting needs in the generated prompt.",
    buildMode: "Build Mode",
    primaryLang: "Primary Language",
    secondaryLang: "Secondary Language (Optional)",
    advancedSettings: "Advanced Settings",
    generate: "Generate Prompt",
    output: "Generated Prompt",
    copy: "Copy to Clipboard",
    copied: "Copied!",
    required: "This field is required",
    invalidUrl: "Contains invalid URL",
    fillFormHint: "Fill out the form and click",
    fillFormAction: "Generate Prompt."
  },
  zh: {
    title: "PromptGen: 模型樹與 HTML 引擎",
    subtitle: "將學術論文逆向工程為獨立的教學工具",
    taskType: "任務類型",
    taskType_academic: "學術文章審查與逆向工程",
    taskType_codebase: "程式碼庫分析",
    taskType_business: "商業報告生成",
    projectName: "專案名稱",
    subject: "主題",
    referenceFiles: "參考檔案",
    dragDrop: "拖放檔案到此處或點擊瀏覽",
    referenceUrls: "參考網址",
    urlsPlaceholder: "在此貼上網址 (一行一個)",
    audience: "目標受眾",
    audienceNote: "注意：選擇多個受眾時請保守，以避免生成提示詞時產生衝突的需求。",
    buildMode: "建置模式",
    primaryLang: "主要語言",
    secondaryLang: "次要語言 (可選)",
    advancedSettings: "進階設定",
    generate: "生成提示詞",
    output: "生成的提示詞",
    copy: "複製到剪貼簿",
    copied: "已複製！",
    required: "此欄位必填",
    invalidUrl: "包含無效的網址",
    fillFormHint: "請填寫表單並點擊",
    fillFormAction: "生成提示詞。"
  }
};

type Lang = 'en' | 'zh';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<Lang>('en');
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'zh' : 'en');
  };

  const [projectName, setProjectName] = useState("");
  const [subject, setSubject] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [urls, setUrls] = useState("");
  const [audience, setAudience] = useState<string[]>([]);
  const [buildMode, setBuildMode] = useState("html_only");
  const [langA, setLangA] = useState("English");
  const [langB, setLangB] = useState("(n/a)");

  // Advanced settings
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [defaultModel, setDefaultModel] = useState("");
  const [licenseOffline, setLicenseOffline] = useState("MIT teaching bundle, all placeholder data, fully offline-capable");
  const [buildStep, setBuildStep] = useState("single-file HTML/React via CDN — no build step");
  const [baselineUx, setBaselineUx] = useState("sticky top navigation bar (position: fixed) that persists across the whole page and includes the language toggle and section links; scroll-margin-top set on every anchored section so jump links don't land behind the bar; mobile-friendly nav that wraps to two rows on narrow screens; every anchorable section has an `id` attribute matching its nav link");

  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFiles(prev => [...prev, ...Array.from(e.dataTransfer.files)]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(prev => [...prev, ...Array.from(e.target.files as FileList)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAudienceToggle = (preset: string) => {
    setAudience(prev => 
      prev.includes(preset) 
        ? prev.filter(p => p !== preset)
        : [...prev, preset]
    );
  };

  const validateUrls = (urlStr: string) => {
    if (!urlStr.trim()) return true;
    const urlList = urlStr.split('\n').map(u => u.trim()).filter(Boolean);
    const urlPattern = /^(https?:\/\/)?([\w.-]+)+(:[0-9]+)?(\/[\w.-]*)*\/?(\?[\w=&.-]+)?(#\w*)?$/i;
    return urlList.every(u => urlPattern.test(u));
  };

  const handleGenerate = () => {
    const newErrors: Record<string, boolean> = {};
    if (!projectName.trim()) newErrors.projectName = true;
    if (!subject.trim()) newErrors.subject = true;
    if (audience.length === 0) newErrors.audience = true;
    if (!validateUrls(urls)) newErrors.urls = true;

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const parsedUrls = urls.split('\n').map(u => u.trim()).filter(Boolean);
      
      const prompt = generatePrompt({
        projectName,
        subject,
        paperPdfFiles: files.map(f => f.name),
        paperPdfUrls: parsedUrls,
        buildMode,
        audiencePreset: audience,
        langA,
        langB,
        defaultModel,
        licenseOffline,
        buildStep,
        baselineUx,
        overrides: {}
      });
      setGeneratedPrompt(prompt);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 pb-20 relative overflow-hidden">
      {/* Background Blobs for hi-tech feel */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/20 dark:bg-primary/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
        <div className="absolute top-[30%] -right-[10%] w-[40%] h-[60%] bg-secondary/20 dark:bg-secondary/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-10 backdrop-blur-xl bg-background/60 border-b border-white/20 dark:border-white/10 shadow-sm py-2">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={hBanner} alt="PromptGen Banner" className="h-[35px] sm:h-[45px] md:h-[55px] w-auto object-contain shrink-0" />
            <div className="flex flex-col justify-center">
              <h1 className="text-[10px] sm:text-xs md:text-sm lg:text-base font-extrabold tracking-tight bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent leading-tight">
                {t.title}
              </h1>
              <p className="text-[8px] sm:text-[9px] md:text-[10px] lg:text-xs text-muted-foreground leading-tight mt-0.5 hidden sm:block">
                {t.subtitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2">
            <button 
              onClick={toggleLang}
              className="p-2 rounded-md hover:bg-muted transition-colors flex items-center gap-1 text-sm font-medium"
            >
              <Globe className="w-4 h-4" />
              {lang === 'en' ? '繁中' : 'EN'}
            </button>
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-md hover:bg-muted transition-colors"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-3 grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-0">
        
        {/* Left Column: Form */}
        <div className="space-y-6">
          <div className="bg-card/80 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl p-5 shadow-xl shadow-primary/5 hover:shadow-primary/10 transition-all duration-300 space-y-4">
            
            {/* Row 1: Task Type & Build Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t.taskType}</label>
                <select className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="academic">{t.taskType_academic}</option>
                  <option value="codebase" disabled>{t.taskType_codebase} (Coming soon)</option>
                  <option value="business" disabled>{t.taskType_business} (Coming soon)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {t.buildMode} <span className="text-destructive">*</span>
                </label>
                <select 
                  value={buildMode}
                  onChange={e => setBuildMode(e.target.value)}
                  className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {Object.keys(BUILD_MODES).map(mode => (
                    <option key={mode} value={mode}>{mode} - {BUILD_MODES[mode]}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Project Name & Subject */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  {t.projectName} <span className="text-destructive">*</span>
                </label>
                <input 
                  type="text" 
                  value={projectName}
                  onChange={e => setProjectName(e.target.value)}
                  className={cn(
                    "w-full bg-background border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2",
                    errors.projectName ? "border-destructive focus:ring-destructive" : "border-border focus:ring-primary"
                  )}
                  placeholder="e.g. MyNextPaperExplained"
                />
                {errors.projectName && <p className="text-xs text-destructive mt-1">{t.required}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {t.subject} <span className="text-destructive">*</span>
                </label>
                <input 
                  type="text" 
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  className={cn(
                    "w-full bg-background border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2",
                    errors.subject ? "border-destructive focus:ring-destructive" : "border-border focus:ring-primary"
                  )}
                  placeholder="e.g. One Vector is All You Need"
                />
                {errors.subject && <p className="text-xs text-destructive mt-1">{t.required}</p>}
              </div>
            </div>

            {/* Row 3: Reference Files & URLs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t.referenceFiles}</label>
                <div 
                  className="border-2 border-dashed border-border hover:border-primary/50 dark:hover:border-primary/50 rounded-xl p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-primary/5 dark:hover:bg-primary/10 transition-all duration-200 group min-h-[60px]"
                  onDragOver={e => e.preventDefault()}
                  onDrop={handleFileDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors group-hover:scale-110 duration-300" />
                  <p className="text-xs text-muted-foreground mt-1">{t.dragDrop}</p>
                  <input 
                    type="file" 
                    multiple 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />
                </div>
                {files.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {files.map((file, idx) => (
                      <li key={idx} className="flex items-center gap-1 bg-muted px-2 py-1 rounded-md text-xs">
                        <span className="truncate max-w-[100px]">{file.name}</span>
                        <button onClick={() => removeFile(idx)} className="text-muted-foreground hover:text-destructive">
                          <X className="w-3 h-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.referenceUrls}</label>
                <textarea 
                  value={urls}
                  onChange={e => setUrls(e.target.value)}
                  className={cn(
                    "w-full bg-background border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 min-h-[60px] resize-none",
                    errors.urls ? "border-destructive focus:ring-destructive" : "border-border focus:ring-primary"
                  )}
                  placeholder={t.urlsPlaceholder}
                  rows={2}
                />
                {errors.urls && <p className="text-xs text-destructive mt-1">{t.invalidUrl}</p>}
              </div>
            </div>

            {/* Target Audience */}
            <div>
              <label className="block text-sm font-medium mb-1">
                {t.audience} <span className="text-destructive">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.keys(AUDIENCE_PRESETS).map(preset => (
                  <label key={preset} className="flex items-start gap-1.5 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="mt-0.5 rounded text-primary focus:ring-primary border-border"
                      checked={audience.includes(preset)}
                      onChange={() => handleAudienceToggle(preset)}
                    />
                    <div>
                      <span className="text-xs font-medium capitalize block">
                        {preset === 'pm' ? 'PM' : preset === 'exec' ? 'Executive' : preset}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
              <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">{t.audienceNote}</p>
              {errors.audience && <p className="text-xs text-destructive mt-1">{t.required}</p>}
            </div>

            {/* Languages */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  {t.primaryLang} <span className="text-destructive">*</span>
                </label>
                <select 
                  value={langA}
                  onChange={e => setLangA(e.target.value)}
                  className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {LANGUAGES.map(l => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.secondaryLang}</label>
                <select 
                  value={langB}
                  onChange={e => setLangB(e.target.value)}
                  className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="(n/a)">(n/a)</option>
                  {LANGUAGES.map(l => (
                    <option key={l} value={l} disabled={l === langA}>{l}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Advanced Settings */}
            <div className="border-t border-border pt-4 mt-2">
              <button 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center justify-between w-full text-sm font-medium hover:text-primary transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  {t.advancedSettings}
                </span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              
              {showAdvanced && (
                <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">Default Model</label>
                    <input 
                      type="text" 
                      value={defaultModel}
                      onChange={e => setDefaultModel(e.target.value)}
                      placeholder="e.g. Claude 3.5 Sonnet, GPT-4o"
                      className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">License Offline Blurb</label>
                    <input 
                      type="text" 
                      value={licenseOffline}
                      onChange={e => setLicenseOffline(e.target.value)}
                      className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">Build Step Pref</label>
                    <input 
                      type="text" 
                      value={buildStep}
                      onChange={e => setBuildStep(e.target.value)}
                      className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">Baseline UX</label>
                    <textarea 
                      value={baselineUx}
                      onChange={e => setBaselineUx(e.target.value)}
                      className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary min-h-[60px]"
                    />
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={handleGenerate}
              className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-bold py-3.5 rounded-xl hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 relative overflow-hidden group"
            >
              <span className="relative z-10">{t.generate}</span>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            </button>
          </div>
        </div>

        {/* Right Column: Output */}
        <div className="space-y-4">
          <div className="bg-card/80 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl p-6 shadow-xl shadow-secondary/5 hover:shadow-secondary/10 transition-all duration-300 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{t.output}</h2>
              {generatedPrompt && (
                <button 
                  onClick={copyToClipboard}
                  className="flex items-center gap-1 px-3 py-1.5 bg-secondary text-secondary-foreground text-sm rounded-md hover:bg-secondary/80 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                  {copied ? t.copied : t.copy}
                </button>
              )}
            </div>
            
            <div className="flex-1 min-h-[500px] relative bg-background/50 backdrop-blur-sm border border-white/10 dark:border-white/5 rounded-xl shadow-inner overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none z-0">
                <img src={qThumb2} alt="Watermark" className="w-1/2 max-w-[250px] object-contain grayscale dark:invert" />
              </div>

              {generatedPrompt ? (
                <textarea 
                  readOnly
                  value={generatedPrompt}
                  className="relative z-10 w-full h-full bg-transparent p-4 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-secondary/50 resize-none leading-relaxed"
                />
              ) : (
                <div className="relative z-10 w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-transparent text-muted-foreground text-sm font-medium text-center p-4">
                  <span>{t.fillFormHint}</span>
                  <span>{t.fillFormAction}</span>
                </div>
              )}
            </div>
            {/* Version Number at the bottom right corner outside the box */}
            <div className="mt-2 text-right text-xs text-muted-foreground font-mono opacity-60">
              v1.0.0
            </div>
          </div>
        </div>
        
      </main>
    </div>
  );
}
