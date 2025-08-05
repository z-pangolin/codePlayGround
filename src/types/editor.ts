export type LanguageType =
  | "html"
  | "css"
  | "scss"
  | "less"
  | "javascript"
  | "typescript";

export type ThemeColor =
  | "html"
  | "css"
  | "scss"
  | "less"
  | "javascript"
  | "typescript";
export interface PreviewContent {
  html: string;
  css: string;
  js: string;
  head: string;
}

export interface EditorOptions {
  automaticLayout: boolean;
  wordWrap: "on" | "off";
  scrollBeyondLastLine: boolean;
  selectOnLineNumbers: boolean;
  folding: boolean;
  fontSize: number;
  lineHeight: number;
}

// 新增编辑器配置接口
export interface EditorConfig {
  fontSize: number;
  lineHeight: number;
  theme: string;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  lineNumbers: boolean;
  folding: boolean;
  autoSaveDelay: number;
}
