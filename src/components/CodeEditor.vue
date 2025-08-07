<template>
  <div class="editor-panel" :class="`${themeColor}-panel`">
    <a-card
      class="editor-card"
      :class="`${themeColor}-card`"
      :bordered="false"
      :body-style="{ padding: 0, height: '100%' }"
    >
      <template #title>
        <a-space>
          <Icon
            :icon="iconName"
            :style="{ color: iconColor, fontSize: '25px' }"
            class="editor-icon"
          />
          <span>{{ title }}</span>
        </a-space>
      </template>
      <div class="editor-container">
        <MonacoEditor
          theme="vs"
          :value="code"
          :language="language"
          @change="handleChange"
          :options="editorOptions"
        ></MonacoEditor>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import MonacoEditor from "monaco-editor-vue3";
import { Icon } from "@iconify/vue";
import type { LanguageType, ThemeColor, EditorConfig } from "../types/editor";

interface Props {
  modelValue: string;
  language: LanguageType;
  title: string;
  iconColor: string;
  themeColor: ThemeColor;
  editorConfig: EditorConfig;
}

interface Emits {
  (e: "update:modelValue", value: string): void;
  (e: "change"): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 双向绑定
const code = computed({
  get: () => props.modelValue,
  set: (value: string) => emit("update:modelValue", value),
});

// 图标组件映射
const iconName = computed(() => {
  const iconMap = {
    html: "vscode-icons:file-type-html",
    css: "vscode-icons:file-type-css",
    scss: "vscode-icons:file-type-scss",
    less: "vscode-icons:file-type-less",
    javascript: "vscode-icons:file-type-js",
    typescript: "vscode-icons:file-type-typescript",
  };
  return (
    iconMap[props.language as keyof typeof iconMap] ||
    "vscode-icons:file-type-js"
  );
});

// 动态编辑器配置
const editorOptions = computed(() => ({
  automaticLayout: true,
  wordWrap: props.editorConfig.wordWrap ? "on" : "off",
  scrollBeyondLastLine: false,
  selectOnLineNumbers: props.editorConfig.lineNumbers,
  folding: props.editorConfig.folding,
  fontSize: props.editorConfig.fontSize,
  lineHeight: props.editorConfig.lineHeight,
  tabSize: props.editorConfig.tabSize,
  minimap: {
    enabled: props.editorConfig.minimap,
  },
}));

// 处理代码变化
const handleChange = (value: string): void => {
  console.log("@@@@", props.language);

  emit("update:modelValue", value);
  emit("change");
};
</script>

<style scoped>
.editor-panel {
  height: 100%;
  overflow: hidden;
}
.editor-icon {
  vertical-align: middle;
  transform: translateY(0px); /* 调整这个值来控制下移距离 */
}
.editor-card {
  height: 100%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.editor-card:hover {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.editor-container {
  height: calc(100% - 57px);
  overflow: hidden;
}

/* HTML编辑器主题 */
.html-card {
  border-top: 3px solid #ff4d4f;
}

.html-card :deep(.ant-card-head) {
  background: linear-gradient(135deg, #fff1f0 0%, #fff2f0 100%);
}

/* CSS编辑器主题 */
.css-card {
  border-top: 3px solid #1890ff;
}

.css-card :deep(.ant-card-head) {
  background: linear-gradient(135deg, #e6f7ff 0%, #f0f8ff 100%);
}

/* JavaScript编辑器主题 */
.javascript-card {
  border-top: 3px solid #faad14;
}

.javascript-card :deep(.ant-card-head) {
  background: linear-gradient(135deg, #fffbe6 0%, #fff7e6 100%);
}
/* Less编辑器主题 */
.less-card {
  border-top: 3px solid #b37feb;
}
.less-card :deep(.ant-card-head) {
  background: linear-gradient(135deg, #f9f0ff 0%, #f0f5ff 100%);
}
/* Scss编辑器主题 */
.scss-card {
  border-top: 3px solid #eb2f96;
}
.scss-card :deep(.ant-card-head) {
  background: linear-gradient(135deg, #fff0f6 0%, #f9f0ff 100%);
}
/* TypeScript编辑器主题 */
.typescript-card {
  border-top: 3px solid #1890ff;
}
.typescript-card :deep(.ant-card-head) {
  background: linear-gradient(135deg, #e6f7ff 0%, #f0f8ff 100%);
}
@media (max-width: 768px) {
  .editor-panel {
    height: 250px;
  }

  .editor-container {
    height: 200px;
  }
}
</style>
