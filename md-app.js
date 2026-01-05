/* 逻辑入口，含路由 + 自动分页 + 主题/背景/导出 */
const editor = document.getElementById("editor");
const editorStatus = document.getElementById("editorStatus");
const previewContainer = document.getElementById("previewContainer");
const previewModeBadge = document.getElementById("previewModeBadge");
const previewHint = document.getElementById("previewHint");
const docSummary = document.getElementById("docSummary");
const modeToggle = document.getElementById("modeToggle");
const modeDesc = document.getElementById("modeDesc");
const exportBtn = document.getElementById("exportBtn");
const themeListEl = document.getElementById("themeList");
const baseFontSizeInput = document.getElementById("baseFontSizeInput");
const cardSettings = document.getElementById("cardSettings");
const ratioSegmented = document.getElementById("ratioSegmented");
const formatSegmented = document.getElementById("formatSegmented");
const bgTypeSegmented = document.getElementById("bgTypeSegmented");
const cardBgThemeList = document.getElementById("cardBgThemeList");
const insertSplitterBtn = document.getElementById("insertSplitterBtn");
const autoPagingCheckbox = document.getElementById("autoPagingCheckbox");
const maxCharsInput = document.getElementById("maxCharsInput");
const toastEl = document.getElementById("toast");
const previewZoomLabel = document.getElementById("zoomLabel");

const state = {
  mode: "wechat",
  markdown: "",
  parsedAst: null,
  baseFontSize: 16,
  themeId: "note",
  cardConfig: {
    ratio: "3:4",
    splitter: "---",
    exportFormat: "png",
    maxCharsPerCard: 600,
    autoPaging: true,
    background: {
      type: "none",
      schemeId: "neutral",
    },
  },
};

// 兜底：如果外部 CDN 未正确加载 marked，则提供一个最简降级实现，避免整个应用失效
if (typeof window !== "undefined" && typeof window.marked === "undefined") {
  window.marked = {
    Renderer: function () {},
    setOptions: function () {},
    parse: function (src) {
      return (src || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\\n/g, "<br />");
    },
  };
}

/* 主题配置、省略注释，和前面一样 */
const themes = [
  {
    id: "note",
    name: "苹果备忘录",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",sans-serif',
      baseFontSize: 16,
      lineHeight: 1.7,
      headingScale: { h1: 1.7, h2: 1.4, h3: 1.2 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#fffaf0",
      text: "#111827",
      accent: "#f97316",
      muted: "#6b7280",
      quoteBar: "#f97316",
      codeBg: "#111827",
    },
    palette: ["#fffaf0", "#f97316", "#111827"],
  },
  {
    id: "bytedance",
    name: "字节范",
    kind: "wechat",
    styleId: "bytedance",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 16,
      lineHeight: 1.75,
      headingScale: { h1: 1.8, h2: 1.5, h3: 1.2 },
      codeFontFamily: "monospace",
    },
    colors: {
      background: "#ffffff",
      text: "#1f2329",
      accent: "#1E80FF",
      muted: "#646a73",
      quoteBar: "#1E80FF",
      codeBg: "#f5f6f7",
    },
    palette: ["#ffffff", "#1E80FF", "#1f2329"],
  },
  {
    id: "ali",
    name: "阿里橙",
    kind: "wechat",
    styleId: "ali",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 16,
      lineHeight: 1.8,
      headingScale: { h1: 1.8, h2: 1.5, h3: 1.2 },
      codeFontFamily: "monospace",
    },
    colors: {
      background: "#ffffff",
      text: "#333333",
      accent: "#FF6A00",
      muted: "#666666",
      quoteBar: "#FF6A00",
      codeBg: "#fff3e0",
    },
    palette: ["#ffffff", "#FF6A00", "#333333"],
  },
  {
    id: "business-blue",
    name: "商务蓝",
    kind: "wechat",
    styleId: "business",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 16,
      lineHeight: 1.8,
      headingScale: { h1: 1.8, h2: 1.5, h3: 1.2 },
      codeFontFamily: "monospace",
    },
    colors: {
      background: "#ffffff",
      text: "#2c3e50",
      accent: "#2980b9",
      muted: "#7f8c8d",
      quoteBar: "#2980b9",
      codeBg: "#f8f9fa",
    },
    palette: ["#ffffff", "#2980b9", "#2c3e50"],
  },
  {
    id: "wechat-green",
    name: "微信绿",
    kind: "wechat",
    styleId: "business",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 16,
      lineHeight: 1.75,
      headingScale: { h1: 1.8, h2: 1.5, h3: 1.2 },
      codeFontFamily: "monospace",
    },
    colors: {
      background: "#ffffff",
      text: "#333333",
      accent: "#07C160",
      muted: "#888888",
      quoteBar: "#07C160",
      codeBg: "#f2f2f2",
    },
    palette: ["#ffffff", "#07C160", "#333333"],
  },
  {
    id: "notebook",
    name: "线圈笔记本",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '"Segoe UI",system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 15,
      lineHeight: 1.8,
      headingScale: { h1: 1.6, h2: 1.3, h3: 1.15 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#fdfdfb",
      text: "#1f2933",
      accent: "#3b82f6",
      muted: "#6b7280",
      quoteBar: "#3b82f6",
      codeBg: "#111827",
    },
    palette: ["#fdfdfb", "#3b82f6", "#1f2933"],
  },
  {
    id: "xhs-bold",
    name: "XHS 醒目",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 18,
      lineHeight: 1.6,
      headingScale: { h1: 1.8, h2: 1.5, h3: 1.3 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#fff1f2",
      text: "#881337",
      accent: "#be123c",
      muted: "#9f1239",
      quoteBar: "#be123c",
      codeBg: "#881337",
    },
    palette: ["#fff1f2", "#be123c", "#881337"],
  },
  {
    id: "xhs-minimal",
    name: "XHS 极简",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 16,
      lineHeight: 2.0,
      headingScale: { h1: 1.6, h2: 1.4, h3: 1.2 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#ffffff",
      text: "#374151",
      accent: "#111827",
      muted: "#6b7280",
      quoteBar: "#e5e7eb",
      codeBg: "#f3f4f6",
    },
    palette: ["#ffffff", "#374151", "#e5e7eb"],
  },
  {
    id: "xhs-glass",
    name: "XHS 磨砂",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 16,
      lineHeight: 1.7,
      headingScale: { h1: 1.7, h2: 1.4, h3: 1.2 },
      codeFontFamily: "monospace",
    },
    colors: {
      background: "#f0f9ff",
      text: "#0c4a6e",
      accent: "#0284c7",
      muted: "#0369a1",
      quoteBar: "#38bdf8",
      codeBg: "#0c4a6e",
    },
    palette: ["#f0f9ff", "#0284c7", "#0c4a6e"],
  },
  {
    id: "xhs-magazine",
    name: "XHS 杂志",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily: '"Songti SC", "SimSun", "STSong", "Times New Roman", serif',
      baseFontSize: 17,
      lineHeight: 1.8,
      headingScale: { h1: 2.0, h2: 1.6, h3: 1.3 },
      codeFontFamily: "monospace",
    },
    colors: {
      background: "#fafaf9",
      text: "#1c1917",
      accent: "#b91c1c",
      muted: "#57534e",
      quoteBar: "#1c1917",
      codeBg: "#1c1917",
    },
    palette: ["#fafaf9", "#1c1917", "#b91c1c"],
  },
  {
    id: "xhs-dark",
    name: "XHS 暗夜",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      baseFontSize: 16,
      lineHeight: 1.7,
      headingScale: { h1: 1.7, h2: 1.4, h3: 1.2 },
      codeFontFamily: "monospace",
    },
    colors: {
      background: "#000000",
      text: "#e5e5e5",
      accent: "#22d3ee",
      muted: "#a3a3a3",
      quoteBar: "#22d3ee",
      codeBg: "#262626",
    },
    palette: ["#000000", "#22d3ee", "#e5e5e5"],
  },
  {
    id: "xhs-handwrite",
    name: "手写便签",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '"LXGW WenKai", "ZCOOL KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif',
      baseFontSize: 17,
      lineHeight: 1.9,
      headingScale: { h1: 1.8, h2: 1.4, h3: 1.2 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#fff7ed",
      text: "#78350f",
      accent: "#f97316",
      muted: "#92400e",
      quoteBar: "#f97316",
      codeBg: "#78350f",
    },
    palette: ["#fff7ed", "#f97316", "#78350f"],
  },
  {
    id: "sticky-yellow",
    name: "便签纸",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '"LXGW WenKai", "ZCOOL KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif',
      baseFontSize: 18,
      lineHeight: 1.8,
      headingScale: { h1: 1.9, h2: 1.5, h3: 1.2 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#fef9c3",
      text: "#3f3f46",
      accent: "#f97316",
      muted: "#78716c",
      quoteBar: "#f97316",
      codeBg: "#3f3f46",
    },
    palette: ["#fef9c3", "#f97316", "#3f3f46"],
  },
  {
    id: "sticky-pink",
    name: "便利贴",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '"LXGW WenKai", "ZCOOL KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif',
      baseFontSize: 18,
      lineHeight: 1.8,
      headingScale: { h1: 1.9, h2: 1.5, h3: 1.2 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#ffe4e6",
      text: "#3f3f46",
      accent: "#fb7185",
      muted: "#9f1239",
      quoteBar: "#fb7185",
      codeBg: "#3f3f46",
    },
    palette: ["#ffe4e6", "#fb7185", "#3f3f46"],
  },
  {
    id: "chalkboard",
    name: "黑板粉笔",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '"LXGW WenKai", "ZCOOL KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif',
      baseFontSize: 18,
      lineHeight: 1.9,
      headingScale: { h1: 1.9, h2: 1.5, h3: 1.2 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#111827",
      text: "#e5e7eb",
      accent: "#facc15",
      muted: "#9ca3af",
      quoteBar: "#22c55e",
      codeBg: "#020617",
    },
    palette: ["#020617", "#22c55e", "#facc15"],
  },
  {
    id: "notebook-class",
    name: "课堂笔记本",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '"LXGW WenKai", "ZCOOL KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif',
      baseFontSize: 17,
      lineHeight: 1.9,
      headingScale: { h1: 1.8, h2: 1.4, h3: 1.2 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#fefce8",
      text: "#1f2937",
      accent: "#2563eb",
      muted: "#6b7280",
      quoteBar: "#f97316",
      codeBg: "#111827",
    },
    palette: ["#fefce8", "#2563eb", "#f97316"],
  },
  {
    id: "xhs-sticker",
    name: "XHS 贴纸感",
    kind: "system",
    styleId: "default",
    typography: {
      fontFamily:
        '"LXGW WenKai", "ZCOOL KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif',
      baseFontSize: 18,
      lineHeight: 1.8,
      headingScale: { h1: 1.9, h2: 1.5, h3: 1.2 },
      codeFontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
    },
    colors: {
      background: "#f9fafb",
      text: "#111827",
      accent: "#ec4899",
      muted: "#6b7280",
      quoteBar: "#22c55e",
      codeBg: "#111827",
    },
    palette: ["#f9fafb", "#ec4899", "#22c55e"],
  },
];

const cardBgSchemes = [
  {
    id: "neutral",
    name: "中性白底",
    type: "none",
    palette: ["#ffffff", "#111827"],
    className: "card-bg-none",
  },
  {
    id: "note-soft",
    name: "暖黄色便签",
    type: "solid",
    palette: ["#fef9c3", "#78350f"],
    className: "card-bg-solid-light",
  },
  {
    id: "dark",
    name: "深色夜间",
    type: "solid",
    palette: ["#0f172a", "#e5e7eb"],
    className: "card-bg-solid-dark",
  },
  {
    id: "gradient-1",
    name: "紫粉渐变",
    type: "gradient",
    palette: ["#6366f1", "#ec4899", "#f9fafb"],
    className: "card-bg-gradient-1",
  },
  {
    id: "gradient-2",
    name: "蓝绿渐变",
    type: "gradient",
    palette: ["#0ea5e9", "#22c55e", "#f9fafb"],
    className: "card-bg-gradient-2",
  },
];

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(() => {
    toastEl.classList.remove("show");
  }, 1800);
}

function getActiveTheme() {
  return themes.find((t) => t.id === state.themeId) || themes[0];
}

/* 公众号排版样式策略 */
const wechatStyleConfigs = {
  // 默认/系统风格
  default: {
    heading: (text, level, theme, baseFont) => {
      const scale = theme.typography.headingScale["h" + level] || 1.2;
      const size = baseFont * scale;
      const marginTop = level === 1 ? 20 : 16;
      return `<h${level} style="font-size:${size}px;margin:${marginTop}px 0 12px;font-weight:600;color:${theme.colors.text};line-height:1.4;">${text}</h${level}>`;
    },
    paragraph: (text, theme, baseFont) => {
      return `<p style="margin:10px 0;font-size:${baseFont}px;line-height:${theme.typography.lineHeight};color:${theme.colors.text};text-align:justify;">${text}</p>`;
    },
    blockquote: (text, theme, baseFont) => {
      return `<blockquote style="margin:16px 0;padding-left:10px;border-left:3px solid ${theme.colors.quoteBar};color:${theme.colors.muted};font-size:${baseFont}px;line-height:1.6;">${text}</blockquote>`;
    },
    list: (body, ordered, theme, baseFont) => {
      const tag = ordered ? "ol" : "ul";
      return `<${tag} style="margin:10px 0 10px 24px;font-size:${baseFont}px;line-height:${theme.typography.lineHeight};color:${theme.colors.text};">${body}</${tag}>`;
    },
    image: (src, alt, theme) => {
       return `<img src="${src}" alt="${alt}" style="display:block;max-width:100%;margin:16px auto;border-radius:4px;box-shadow:0 2px 8px rgba(0,0,0,0.05);">`;
    }
  },
  // 字节范
  bytedance: {
    heading: (text, level, theme, baseFont) => {
      const color = theme.colors.accent;
      if (level === 1) {
        return `<h1 style="display:block;margin:30px 0 20px;font-size:${baseFont * 1.8}px;font-weight:bold;color:#000;border-left:6px solid ${color};padding-left:12px;line-height:1.2;">${text}</h1>`;
      }
      if (level === 2) {
        return `<h2 style="display:block;margin:24px 0 16px;font-size:${baseFont * 1.5}px;font-weight:bold;color:${color};border-bottom:1px solid #eee;padding-bottom:10px;"><span style="display:inline-block;border-bottom:3px solid ${color};padding-bottom:4px;margin-bottom:-12px;">${text}</span></h2>`;
      }
      return `<h3 style="margin:18px 0;font-size:${baseFont * 1.2}px;font-weight:bold;color:#333;padding-left:8px;border-left:3px solid ${color};">${text}</h3>`;
    },
    blockquote: (text, theme, baseFont) => {
      return `<blockquote style="margin:20px 0;padding:16px;background:#f6f8fa;border-left:4px solid ${theme.colors.accent};color:#555;font-size:${baseFont}px;border-radius:4px;line-height:1.6;">${text}</blockquote>`;
    },
    list: (body, ordered, theme, baseFont) => {
       const tag = ordered ? "ol" : "ul";
       return `<${tag} style="margin:10px 0 10px 24px;font-size:${baseFont}px;line-height:${theme.typography.lineHeight};color:${theme.colors.text};">${body}</${tag}>`;
    }
  },
  // 阿里橙
  ali: {
    heading: (text, level, theme, baseFont) => {
      const color = theme.colors.accent;
      if (level === 1) {
        return `<h1 style="display:block;margin:32px 0 24px;text-align:center;font-size:${baseFont * 1.8}px;font-weight:bold;color:${color};letter-spacing:1px;">${text}</h1>`;
      }
      if (level === 2) {
        return `<h2 style="display:block;margin:24px 0 16px;text-align:center;"><span style="display:inline-block;background:${theme.colors.codeBg || '#fff3e0'};color:${color};padding:6px 18px;border-radius:20px;font-size:${baseFont * 1.4}px;font-weight:bold;box-shadow:0 2px 6px rgba(255,106,0,0.15);">${text}</span></h2>`;
      }
      return `<h3 style="margin:18px 0;font-size:${baseFont * 1.2}px;font-weight:bold;color:${color};text-align:center;">${text}</h3>`;
    },
    blockquote: (text, theme, baseFont) => {
      return `<blockquote style="margin:20px 0;padding:20px;background:#fffaf5;border:1px dashed ${theme.colors.accent};color:#666;font-size:${baseFont}px;border-radius:8px;text-align:justify;">${text}</blockquote>`;
    }
  },
  // 商务蓝/绿
  business: {
    heading: (text, level, theme, baseFont) => {
       const color = theme.colors.accent;
       if (level === 1) return `<h1 style="margin:24px 0 16px;font-size:${baseFont * 1.7}px;color:${color};border-bottom:2px solid ${color};padding-bottom:8px;font-weight:bold;">${text}</h1>`;
       if (level === 2) return `<h2 style="margin:22px 0 14px;font-size:${baseFont * 1.4}px;color:#fff;background:${color};display:inline-block;padding:6px 16px;border-radius:4px 4px 0 0;font-weight:bold;">${text}</h2><div style="height:1px;background:${color};margin-top:-1px;margin-bottom:16px;opacity:0.5;"></div>`;
       return `<h3 style="margin:18px 0;font-size:${baseFont * 1.2}px;color:${theme.colors.text};font-weight:bold;">${text}</h3>`;
    }
  }
};

/* 公众号 HTML 渲染 */
function buildWechatHtml(markdown) {
  const theme = getActiveTheme();
  const baseFont = state.baseFontSize || theme.typography.baseFontSize;
  const renderer = new marked.Renderer();
  
  // 获取当前主题的样式策略，如果未定义则回退到 default
  const styleConfig = wechatStyleConfigs[theme.styleId] || wechatStyleConfigs.default;
  
  // 辅助函数：获取特定元素的渲染函数，支持继承 default
  const getRenderFn = (type) => styleConfig[type] || wechatStyleConfigs.default[type];

  renderer.heading = function (first, second) {
    let text = first;
    let level = second;
    if (typeof first === "object" && first) {
      const token = first;
      level = token.depth || 1;
      text = this.parser && token.tokens ? this.parser.parseInline(token.tokens) : token.text || "";
    }
    return getRenderFn('heading')(text, level, theme, baseFont);
  };

  renderer.paragraph = function (arg) {
    let text = arg;
    if (typeof arg === "object" && arg) {
      const token = arg;
      text = this.parser && token.tokens ? this.parser.parseInline(token.tokens) : token.text || "";
    }
    // 忽略空段落
    if (!text || text.trim() === '') return '';
    return getRenderFn('paragraph')(text, theme, baseFont);
  };

  renderer.blockquote = function (arg) {
    let quote = arg;
    if (typeof arg === "object" && arg) {
      const token = arg;
      quote = this.parser && token.tokens ? this.parser.parse(token.tokens) : token.text || "";
    }
    return getRenderFn('blockquote')(quote, theme, baseFont);
  };

  renderer.code = function (arg) {
    let code = typeof arg === "object" && arg ? arg.text || "" : arg || "";
    const escaped = String(code).replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return (
      '<pre style="margin:12px 0;padding:12px;background:' +
      theme.colors.codeBg +
      ";color:#f9fafb;border-radius:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;font-size:" +
      (baseFont - 2) +
      'px;font-family:Consolas,Monaco,monospace;"><code>' +
      escaped +
      "</code></pre>"
    );
  };

  renderer.codespan = function (arg) {
    let text = typeof arg === "object" && arg ? arg.text || "" : arg || "";
    return (
      '<code style="font-family:' +
      theme.typography.codeFontFamily +
      ";font-size:" +
      (baseFont - 1) +
      'px;padding:2px 4px;margin:0 2px;border-radius:3px;background:rgba(27,31,35,0.05);color:#d05;">' +
      text +
      "</code>"
    );
  };

  renderer.list = function (first, second) {
    let body = first;
    let ordered = second;
    if (typeof first === "object" && first) {
      const token = first;
      body = this.parser && token.items ? this.parser.parse(token.items) : "";
      ordered = token.ordered;
    }
    return getRenderFn('list')(body, ordered, theme, baseFont);
  };
  
  renderer.image = function(href, title, text) {
      return getRenderFn('image')(href, text || '', theme);
  };

  renderer.link = function (first, title, text) {
    if (typeof first === "object" && first) {
      const token = first;
      const href = token.href || "";
      const inner = this.parser && token.tokens ? this.parser.parseInline(token.tokens) : token.text || "";
      const safeHref = DOMPurify.sanitize(href);
      return `<a href="${safeHref}" style="color:${theme.colors.accent};text-decoration:none;border-bottom:1px solid ${theme.colors.accent};">${inner}</a>`;
    }
    const safeHref = DOMPurify.sanitize(first);
    return `<a href="${safeHref}" style="color:${theme.colors.accent};text-decoration:none;border-bottom:1px solid ${theme.colors.accent};">${text}</a>`;
  };
  
  // Custom Table Renderer (WeChat style)
  renderer.table = function(header, body) {
      return `<div style="overflow-x:auto;margin:16px 0;"><table style="border-collapse:collapse;width:100%;font-size:${baseFont-1}px;text-align:left;">
          <thead style="background:#f6f8fa;">${header}</thead>
          <tbody>${body}</tbody>
      </table></div>`;
  };
  renderer.tablerow = function(content) {
      return `<tr>${content}</tr>`;
  };
  renderer.tablecell = function(content, flags) {
      const tag = flags.header ? 'th' : 'td';
      const style = "border:1px solid #dfe2e5;padding:8px 12px;" + (flags.header ? "font-weight:bold;" : "");
      return `<${tag} style="${style}">${content}</${tag}>`;
  };

  marked.setOptions({
    breaks: true,
    gfm: true,
    renderer,
  });

  const rawHtml = marked.parse(markdown || "");
  const sanitized = DOMPurify.sanitize(rawHtml);

  // 外层容器样式
  const containerStyle =
    "font-family:" +
    theme.typography.fontFamily +
    ";font-size:" +
    baseFont +
    "px;line-height:" +
    theme.typography.lineHeight +
    ";color:" +
    theme.colors.text +
    ";word-break:break-word;";

  const html =
    '<div style="' +
    containerStyle +
    '">' +
    sanitized +
    "</div>";

  return html;
}

/* 比例到像素 */
function ratioToSize(ratio) {
  if (ratio === "4:3") {
    return { width: 1080, height: 810 };
  }
  return { width: 1080, height: 1440 };
}

/* 按段落 + 字数拆分长文本 */
function smartSplitLongText(text, maxChars) {
  const paragraphs = text.split(/\n{2,}/);
  const result = [];
  let current = "";
  paragraphs.forEach((p) => {
    const trimmed = p.trim();
    if (!trimmed) return;
    if ((current + "\n\n" + trimmed).replace(/\s+/g, "").length > maxChars) {
      if (current) {
        result.push(current.trim());
        current = trimmed;
      } else {
        result.push(trimmed);
        current = "";
      }
    } else {
      current = current ? current + "\n\n" + trimmed : trimmed;
    }
  });
  if (current.trim()) result.push(current.trim());
  return result.length ? result : [text.trim()];
}

/* 按 --- 分卡，必要时自动分页 */
function splitCards(markdown, splitter) {
  const normalized = String(markdown || "").replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const rawCards = [];
  let current = [];
  for (const line of lines) {
    if (/^\s*---\s*$/.test(line)) {
      if (current.length > 0) {
        rawCards.push(current.join("\n").trim());
        current = [];
      }
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) {
    rawCards.push(current.join("\n").trim());
  }

  const baseCards = rawCards.length ? rawCards : [normalized.trim()];
  const finalCards = [];

  baseCards.forEach((cardText) => {
    const text = cardText.trim();
    if (!text) return;

    if (!state.cardConfig.autoPaging) {
      finalCards.push(text);
      return;
    }

    const maxChars = state.cardConfig.maxCharsPerCard || 600;
    const segments = smartSplitLongText(text, maxChars);
    segments.forEach((seg) => {
      if (seg.trim()) finalCards.push(seg.trim());
    });
  });

  return finalCards;
}

/* 卡片 HTML 渲染 */
function buildCardHtml(markdown) {
  const theme = getActiveTheme();
  const baseFont = state.baseFontSize || theme.typography.baseFontSize;
  const renderer = new marked.Renderer();

  renderer.heading = function (first, second) {
    let text = first;
    let level = second;
    if (typeof first === "object" && first) {
      const token = first;
      level = token.depth || 1;
      text = this.parser && token.tokens ? this.parser.parseInline(token.tokens) : token.text || "";
    }
    const scale = theme.typography.headingScale["h" + level] || 1.2;
    const size = baseFont * scale;
    const marginTop = level === 1 ? 8 : 6;
    return (
      "<h" +
      level +
      ' style="margin:' +
      marginTop +
      'px 0 4px;font-size:' +
      size +
      "px;font-weight:600;\">" +
      text +
      "</h" +
      level +
      ">"
    );
  };

  renderer.paragraph = function (arg) {
    let text = arg;
    if (typeof arg === "object" && arg) {
      const token = arg;
      text = this.parser && token.tokens ? this.parser.parseInline(token.tokens) : token.text || "";
    }
    return (
      '<p style="margin:4px 0;font-size:' +
      baseFont +
      "px;line-height:" +
      theme.typography.lineHeight +
      ';">' +
      text +
      "</p>"
    );
  };

  renderer.blockquote = function (arg) {
    let quote = arg;
    if (typeof arg === "object" && arg) {
      const token = arg;
      quote = this.parser && token.tokens ? this.parser.parse(token.tokens) : token.text || "";
    }
    return (
      '<blockquote style="margin:4px 0;padding-left:6px;border-left:3px solid rgba(255,255,255,0.6);opacity:0.9;">' +
      quote +
      "</blockquote>"
    );
  };

  renderer.code = function (arg) {
    let code = typeof arg === "object" && arg ? arg.text || "" : arg || "";
    const escaped = String(code).replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return (
      '<pre style="margin:4px 0;padding:6px 8px;border-radius:6px;background:rgba(15,23,42,0.9);color:#f9fafb;font-size:' +
      (baseFont - 2) +
      'px;overflow:auto;"><code>' +
      escaped +
      "</code></pre>"
    );
  };

  renderer.codespan = function (arg) {
    let text = typeof arg === "object" && arg ? arg.text || "" : arg || "";
    return (
      '<code style="font-family:' +
      theme.typography.codeFontFamily +
      ";font-size:" +
      (baseFont - 2) +
      'px;color:#b45309;">' +
      text +
      "</code>"
    );
  };

  renderer.list = function (first, second) {
    if (typeof first === "object" && first) {
      const token = first;
      const body = this.parser && token.items ? this.parser.parse(token.items) : "";
      const tag = token.ordered ? "ol" : "ul";
      return (
        "<" +
        tag +
        ' style="margin:4px 0 4px 18px;font-size:' +
        baseFont +
        'px;">' +
        body +
        "</" +
        tag +
        ">"
      );
    }
    const body = first;
    const ordered = second;
    const tag = ordered ? "ol" : "ul";
    return (
      "<" +
      tag +
      ' style="margin:4px 0 4px 18px;font-size:' +
      baseFont +
      'px;">' +
      body +
      "</" +
      tag +
      ">"
    );
  };

  marked.setOptions({
    breaks: true,
    gfm: true,
    renderer,
  });

  const rawHtml = marked.parse(markdown || "");
  const sanitized = DOMPurify.sanitize(rawHtml);
  return '<div class="card-inner-body">' + sanitized + "</div>";
}

function renderWechatPreview() {
  const html = buildWechatHtml(state.markdown);
  const theme = getActiveTheme();
  previewContainer.innerHTML = "";
  const wrapper = document.createElement("div");
  wrapper.className = "preview-wechat-root theme-article-" + theme.id;
  wrapper.innerHTML = html;
  previewContainer.appendChild(wrapper);
}

function getCardBgClass() {
  const scheme = cardBgSchemes.find((s) => s.id === state.cardConfig.background.schemeId);
  if (!scheme) return "card-bg-none";
  return scheme.className;
}

function renderCardPreview() {
  const cards = splitCards(state.markdown, state.cardConfig.splitter);
  const ratio = state.cardConfig.ratio;
  const size = ratioToSize(ratio);
  const theme = getActiveTheme();
  const baseFont = state.baseFontSize || theme.typography.baseFontSize;

  previewContainer.innerHTML = "";
  const list = document.createElement("div");
  list.className = "preview-card-list";

  cards.forEach((cardMd, index) => {
    const html = buildCardHtml(cardMd);
    const wrapper = document.createElement("div");
    wrapper.className = "card-preview-wrapper";

    const card = document.createElement("div");
    card.className =
      "card-preview-card " + getCardBgClass() + " card-theme-" + theme.id;
    card.style.width = size.width / 2 + "px";
    card.style.height = size.height / 2 + "px";
    card.dataset.cardIndex = String(index + 1);

    const badge = document.createElement("div");
    badge.className = "card-index-badge";
    badge.textContent = "卡片 " + (index + 1);

    const inner = document.createElement("div");
    inner.className = "card-inner-content";
    inner.style.fontFamily = theme.typography.fontFamily;
    inner.style.fontSize = baseFont + "px";
    inner.innerHTML = html;

    card.appendChild(badge);
    card.appendChild(inner);
    wrapper.appendChild(card);
    list.appendChild(wrapper);
  });

  previewContainer.appendChild(list);
}

function updatePreview() {
  if (!state.markdown.trim()) {
    previewContainer.innerHTML =
      '<div class="preview-placeholder">开始在左侧输入或粘贴 Markdown 文本</div>';
    return;
  }
  if (state.mode === "wechat") {
    renderWechatPreview();
  } else {
    renderCardPreview();
  }
}

function updateModeUI() {
  const buttons = modeToggle.querySelectorAll(".mode-toggle-btn");
  buttons.forEach((btn) => {
    const mode = btn.getAttribute("data-mode");
    btn.classList.toggle("active", mode === state.mode);
  });
  
  // 更新导出按钮文本
  const exportBtnSpan = exportBtn.querySelector("span:last-child");

  if (state.mode === "wechat") {
    previewModeBadge.textContent = "公众号模式";
    previewHint.textContent = "公众号排版预览";
    modeDesc.textContent = "公众号模式：复制排版到公众号后台";
    cardSettings.style.display = "none";
    if (exportBtnSpan) exportBtnSpan.textContent = "复制公众号";
  } else {
    previewModeBadge.textContent = "知识卡片模式";
    previewHint.textContent = "卡片/长图预览，支持导出所有卡片";
    modeDesc.textContent = "卡片模式：按分隔符拆分或自动分页";
    cardSettings.style.display = "block";
    if (exportBtnSpan) exportBtnSpan.textContent = "导出卡片";
  }

  // 检查当前主题是否有效，无效则重置
  const currentTheme = themes.find(t => t.id === state.themeId);
  let isValid = false;
  if (state.mode === "wechat") {
    isValid = currentTheme && (currentTheme.kind === "wechat" || currentTheme.id === "note");
    if (!isValid) state.themeId = "note"; // 默认回退到通用
  } else {
    isValid = currentTheme && (currentTheme.kind === "system"); // note is system
    if (!isValid) state.themeId = "note";
  }

  // 刷新主题列表
  renderThemeList();
}

function updateDocSummary() {
  const text = state.markdown || "";
  const lines = text.split(/\r\n|\n/);
  const words = text.replace(/\s+/g, "").length;
  docSummary.textContent = lines.length + " 行 · " + words + " 字";
}

function updateCursorStatus() {
  const value = editor.value;
  const pos = editor.selectionStart || 0;
  const until = value.slice(0, pos);
  const lines = until.split(/\r\n|\n/);
  const line = lines.length;
  const col = lines[lines.length - 1].length + 1;
  const totalText = value || "";
  const wordCount = totalText.replace(/\s+/g, "").length;
  editorStatus.innerHTML =
    "<span>行 " + line + ", 列 " + col + "</span><span>字数 " + wordCount + "</span>";
}

function insertAroundSelection(prefix, suffix) {
  suffix = suffix === undefined ? prefix : suffix;
  const start = editor.selectionStart || 0;
  const end = editor.selectionEnd || 0;
  const value = editor.value;
  const before = value.slice(0, start);
  const selected = value.slice(start, end);
  const after = value.slice(end);
  const newValue = before + prefix + selected + suffix + after;
  editor.value = newValue;
  const cursor = start + prefix.length + selected.length + suffix.length;
  editor.focus();
  editor.setSelectionRange(cursor, cursor);
  state.markdown = editor.value;
  updateDocSummary();
  schedulePreview();
}

function insertBlock(text) {
  const pos = editor.selectionStart || 0;
  const value = editor.value;
  const before = value.slice(0, pos);
  const after = value.slice(pos);
  const prefix = before.endsWith("\n") || before.length === 0 ? "" : "\n";
  const newValue = before + prefix + text + "\n" + after;
  editor.value = newValue;
  const cursor = before.length + prefix.length + text.length + 1;
  editor.focus();
  editor.setSelectionRange(cursor, cursor);
  state.markdown = editor.value;
  updateDocSummary();
  schedulePreview();
}

function handleToolbarAction(action) {
  if (action === "h1") {
    insertBlock("# ");
  } else if (action === "h2") {
    insertBlock("## ");
  } else if (action === "h3") {
    insertBlock("### ");
  } else if (action === "bold") {
    insertAroundSelection("**", "**");
  } else if (action === "italic") {
    insertAroundSelection("*", "*");
  } else if (action === "strike") {
    insertAroundSelection("~~", "~~");
  } else if (action === "link") {
    const url = window.prompt("请输入链接地址");
    if (!url) return;
    insertAroundSelection("[链接文本](", ")");
    const pos = editor.selectionStart - 1;
    const value = editor.value;
    const before = value.slice(0, pos);
    const after = value.slice(pos);
    editor.value = before + url + after;
    editor.setSelectionRange(before.length + url.length, before.length + url.length);
    state.markdown = editor.value;
    updateDocSummary();
    schedulePreview();
  } else if (action === "image") {
    const url = window.prompt("请输入图片 URL（仅支持外链）");
    if (!url) return;
    insertBlock("![](" + url + ")");
  } else if (action === "quote") {
    insertBlock("> ");
  } else if (action === "code") {
    insertBlock("``` \n代码内容\n```");
  } else if (action === "ul") {
    insertBlock("- 列表项");
  } else if (action === "ol") {
    insertBlock("1. 列表项");
  } else if (action === "hr") {
    insertBlock("---");
  } else if (action === "table") {
    const tpl = "| 列1 | 列2 |\n| --- | --- |\n| 内容1 | 内容2 |";
    insertBlock(tpl);
  }
}

let previewTimer = null;
function schedulePreview() {
  if (previewTimer) window.clearTimeout(previewTimer);
  previewTimer = window.setTimeout(() => {
    previewTimer = null;
    updatePreview();
  }, 220);
}

function renderThemeList() {
  themeListEl.innerHTML = "";
  
  // 根据模式过滤主题
  const visibleThemes = themes.filter(t => {
    if (state.mode === "wechat") {
      // 公众号模式：显示 wechat 类型 + note (通用)
      return t.kind === "wechat" || t.id === "note";
    } else {
      // 卡片模式：显示 system 类型 (包含 note)
      return t.kind === "system";
    }
  });

  visibleThemes.forEach((t) => {
    const card = document.createElement("div");
    card.className = "theme-card" + (t.id === state.themeId ? " active" : "");
    card.dataset.themeId = t.id;

    const row = document.createElement("div");
    row.className = "theme-title-row";
    const name = document.createElement("div");
    name.className = "theme-name";
    name.textContent = t.name;
    const kind = document.createElement("div");
    kind.className = "theme-kind";
    // 显示更友好的类型名称
    kind.textContent = t.kind === "wechat" ? "公众号排版" : (t.id === "note" ? "通用风格" : "卡片风格");
    row.appendChild(name);
    row.appendChild(kind);

    const paletteRow = document.createElement("div");
    paletteRow.className = "theme-palette";
    t.palette.forEach((color) => {
      const dot = document.createElement("div");
      dot.className = "theme-dot";
      dot.style.background = color;
      paletteRow.appendChild(dot);
    });

    card.appendChild(row);
    card.appendChild(paletteRow);
    themeListEl.appendChild(card);
  });
}

function renderCardBgThemeList() {
  cardBgThemeList.innerHTML = "";
  cardBgSchemes.forEach((scheme) => {
    const card = document.createElement("div");
    const isActive = state.cardConfig.background.schemeId === scheme.id;
    const matchesType =
      scheme.type === state.cardConfig.background.type || scheme.id === "neutral";
    card.className = "theme-card" + (isActive ? " active" : "");
    card.dataset.schemeId = scheme.id;
    card.style.opacity = matchesType ? "1" : "0.45";

    const row = document.createElement("div");
    row.className = "theme-title-row";
    const name = document.createElement("div");
    name.className = "theme-name";
    name.textContent = scheme.name;
    const kind = document.createElement("div");
    kind.className = "theme-kind";
    kind.textContent =
      scheme.type === "none" ? "系统默认" : scheme.type === "solid" ? "纯色" : "渐变";
    row.appendChild(name);
    row.appendChild(kind);

    const paletteRow = document.createElement("div");
    paletteRow.className = "theme-palette";
    scheme.palette.forEach((color) => {
      const dot = document.createElement("div");
      dot.className = "theme-dot";
      dot.style.background = color;
      paletteRow.appendChild(dot);
    });

    card.appendChild(row);
    card.appendChild(paletteRow);
    cardBgThemeList.appendChild(card);
  });
}

function handleExportWechat() {
  if (!state.markdown.trim()) {
    showToast("请先输入内容");
    return;
  }
  const html = buildWechatHtml(state.markdown);
  // 使用 Clipboard API 写入 text/html 类型，确保在公众号后台粘贴时保持格式
  if (navigator.clipboard && navigator.clipboard.write) {
    const blobHtml = new Blob([html], { type: "text/html" });
    const blobText = new Blob([state.markdown], { type: "text/plain" });
    const item = new ClipboardItem({
      "text/html": blobHtml,
      "text/plain": blobText,
    });
    navigator.clipboard
      .write([item])
      .then(() => {
        showToast("已复制排版内容到剪贴板，可直接粘贴到公众号后台");
      })
      .catch((err) => {
        console.error("Clipboard write failed:", err);
        showToast("复制失败，请尝试使用 Chrome 浏览器");
      });
  } else {
    // 降级方案：仅复制 HTML 源码（无法完美支持排版粘贴，提示用户）
    const temp = document.createElement("textarea");
    temp.value = html;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    showToast("浏览器不支持富文本复制，已复制 HTML 源码");
  }
}

async function handleExportCards() {
  if (!state.markdown.trim()) {
    showToast("请先输入内容");
    return;
  }
  const cards = splitCards(state.markdown, state.cardConfig.splitter);
  const ratio = state.cardConfig.ratio;
  const size = ratioToSize(ratio);
  const format = state.cardConfig.exportFormat;

  const cardEls = Array.from(previewContainer.querySelectorAll(".card-preview-card"));
  if (!cardEls.length) {
    showToast("没有可导出的卡片");
    return;
  }

  showToast("正在生成卡片，请稍候…");
  const zip = new JSZip();
  const folder = zip.folder("cards");
  const promises = cardEls.map((cardEl, idx) => {
    const desiredWidth = size.width;
    const currentWidth = cardEl.clientWidth || 1;
    const scale = desiredWidth / currentWidth;
    return html2canvas(cardEl, {
      backgroundColor: null,
      scale,
    }).then((canvas) => {
      const mime = format === "jpg" ? "image/jpeg" : "image/png";
      return new Promise((resolve) => {
        canvas.toBlob(
          (blob) => {
            const index = String(idx + 1).padStart(2, "0");
            const name = "card_" + index + (format === "jpg" ? ".jpg" : ".png");
            folder.file(name, blob);
            resolve();
          },
          mime,
          format === "jpg" ? 0.92 : 1
        );
      });
    });
  });

  await Promise.all(promises);
  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, "cards.zip");
  showToast("已导出所有卡片");
}

function initToolbar() {
  const toolbar = document.getElementById("editorToolbar");
  toolbar.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    if (!action) return;
    handleToolbarAction(action);
  });
}

/* 轻量 hash 路由：#/wechat 或 #/card */
function applyRouteMode() {
  const hash = window.location.hash.replace("#", "").toLowerCase();
  if (hash === "card") {
    state.mode = "card";
  } else if (hash === "wechat") {
    state.mode = "wechat";
  }
}
function pushRouteMode() {
  const targetHash = state.mode === "card" ? "#card" : "#wechat";
  if (window.location.hash !== targetHash) {
    window.location.hash = targetHash;
  }
}
function initModeToggle() {
  modeToggle.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const mode = btn.getAttribute("data-mode");
    if (!mode || mode === state.mode) return;
    state.mode = mode;
    pushRouteMode();
    updateModeUI();
    updatePreview();
  });

  window.addEventListener("hashchange", () => {
    const prev = state.mode;
    applyRouteMode();
    if (state.mode !== prev) {
      updateModeUI();
      updatePreview();
    }
  });
}

function initThemeSelection() {
  themeListEl.addEventListener("click", (e) => {
    const card = e.target.closest(".theme-card");
    if (!card) return;
    const id = card.dataset.themeId;
    if (!id || id === state.themeId) return;
    state.themeId = id;
    renderThemeList();
    schedulePreview();
  });
}

function initCardSettings() {
  ratioSegmented.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const ratio = btn.getAttribute("data-ratio");
    if (!ratio || ratio === state.cardConfig.ratio) return;
    state.cardConfig.ratio = ratio;
    ratioSegmented
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("active", b === btn));
    if (state.mode === "card") renderCardPreview();
  });

  formatSegmented.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const format = btn.getAttribute("data-format");
    if (!format || format === state.cardConfig.exportFormat) return;
    state.cardConfig.exportFormat = format;
    formatSegmented
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("active", b === btn));
  });

  bgTypeSegmented.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const type = btn.getAttribute("data-bgtype");
    if (!type || type === state.cardConfig.background.type) return;
    state.cardConfig.background.type = type;
    bgTypeSegmented
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("active", b === btn));
    const currentScheme = cardBgSchemes.find(
      (s) => s.id === state.cardConfig.background.schemeId
    );
    if (currentScheme && currentScheme.type !== type && type !== "none") {
      const candidate = cardBgSchemes.find((s) => s.type === type);
      if (candidate) state.cardConfig.background.schemeId = candidate.id;
    }
    if (type === "none") state.cardConfig.background.schemeId = "neutral";
    renderCardBgThemeList();
    if (state.mode === "card") renderCardPreview();
  });

  cardBgThemeList.addEventListener("click", (e) => {
    const card = e.target.closest(".theme-card");
    if (!card) return;
    const schemeId = card.dataset.schemeId;
    if (!schemeId) return;
    const scheme = cardBgSchemes.find((s) => s.id === schemeId);
    if (!scheme) return;
    if (scheme.type !== state.cardConfig.background.type && scheme.id !== "neutral") return;
    state.cardConfig.background.schemeId = schemeId;
    renderCardBgThemeList();
    if (state.mode === "card") renderCardPreview();
  });

  insertSplitterBtn.addEventListener("click", () => {
    insertBlock("---");
  });

  autoPagingCheckbox.addEventListener("change", () => {
    state.cardConfig.autoPaging = autoPagingCheckbox.checked;
    if (state.mode === "card") renderCardPreview();
  });

  maxCharsInput.addEventListener("change", () => {
    const v = parseInt(maxCharsInput.value, 10);
    if (!Number.isFinite(v)) return;
    state.cardConfig.maxCharsPerCard = Math.max(200, Math.min(v, 1500));
    maxCharsInput.value = state.cardConfig.maxCharsPerCard;
    if (state.mode === "card") renderCardPreview();
  });
}

function initEditor() {
  editor.addEventListener("input", () => {
    state.markdown = editor.value;
    updateDocSummary();
    updateCursorStatus();
    schedulePreview();
  });
  editor.addEventListener("click", updateCursorStatus);
  editor.addEventListener("keyup", updateCursorStatus);
}

function initExportButton() {
  exportBtn.addEventListener("click", () => {
    if (state.mode === "wechat") {
      handleExportWechat();
    } else {
      handleExportCards();
    }
  });
}

function initBaseFontSize() {
  baseFontSizeInput.addEventListener("change", () => {
    const v = parseInt(baseFontSizeInput.value, 10);
    if (!Number.isFinite(v)) return;
    state.baseFontSize = v;
    schedulePreview();
  });
}

function initZoomLabel() {
  previewZoomLabel.textContent = "100%";
}

function initDefaultContent() {
  const demo = [
    "# Markdown 排版 & 知识卡片示例",
    "",
    "这是一个示例文档，可以通过上方工具栏插入**标题、加粗、列表、表格**等内容。",
    "",
    "你可以在右侧切换到「知识卡片模式」，使用 `---` 分隔不同卡片：",
    "",
    "---",
    "",
    "## 卡片 1：使用场景",
    "",
    "- 输出公众号文章排版内容",
    "- 生成 3:4 或 4:3 的知识卡片图片",
    "- 保持主题与配色统一",
    "",
    "---",
    "",
    "## 卡片 2：自动分页示例",
    "",
    "当某张卡片的内容过长时，系统会按照段落和大致字数自动拆分为多张卡片，避免单卡内容高度过长。",
  ].join("\n");
  editor.value = demo;
  state.markdown = demo;
  updateDocSummary();
  updateCursorStatus();
  schedulePreview();
}

function init() {
  renderThemeList();
  renderCardBgThemeList();
  initToolbar();
  applyRouteMode();
  updateModeUI();
  initCardSettings();
  initThemeSelection();
  initEditor();
  initExportButton();
  initBaseFontSize();
  initZoomLabel();
  initModeToggle();
  initDefaultContent();
}

init();
