<template>
  <div class="editors-section" id="editors-container">
    <CodeEditor
      id="html-panel"
      v-model="htmlCode"
      :language="htmlType"
      :title="htmlType.toUpperCase()"
      icon-color="#ff4d4f"
      :editorConfig="editorConfig"
      :theme-color="htmlType"
      @change="handleCodeChange"
    />
    <CodeEditor
      id="css-panel"
      v-model="cssCode"
      :language="cssType"
      :title="cssType.toUpperCase()"
      icon-color="#1890ff"
      :editorConfig="editorConfig"
      :theme-color="cssType"
      @change="handleCodeChange"
    />
    <CodeEditor
      id="js-panel"
      v-model="jsCode"
      :language="jsType"
      :title="jsType"
      :editorConfig="editorConfig"
      icon-color="#faad14"
      :theme-color="jsType"
      @change="handleCodeChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import Split from "split.js";
import CodeEditor from "./CodeEditor.vue";
import type { LanguageType, EditorConfig } from "../types/editor";

interface Props {
  htmlCode: string;
  cssCode: string;
  jsCode: string;
  htmlType: LanguageType;
  cssType: LanguageType;
  jsType: LanguageType;
  editorConfig: EditorConfig;
}

interface Emits {
  (e: "update:htmlCode", value: string): void;
  (e: "update:cssCode", value: string): void;
  (e: "update:jsCode", value: string): void;
  (e: "codeChange"): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 双向绑定的计算属性
const htmlCode = computed({
  get: () => props.htmlCode,
  set: (value: string) => emit("update:htmlCode", value),
});

const cssCode = computed({
  get: () => props.cssCode,
  set: (value: string) => emit("update:cssCode", value),
});

const jsCode = computed({
  get: () => props.jsCode,
  set: (value: string) => emit("update:jsCode", value),
});

// 处理代码变化
const handleCodeChange = (): void => {
  emit("codeChange");
};

// 初始化Split.js
onMounted(() => {
  Split(["#html-panel", "#css-panel", "#js-panel"], {
    sizes: [33.33, 34.34, 33.34],
    minSize: 200,
    gutterSize: 8,
    cursor: "col-resize",
    direction: "horizontal",
    gutterStyle: (dimension, gutterSize) => ({
      "background-color": "#e8e8e8",
      "border-left": "1px solid #d9d9d9",
      "border-right": "1px solid #d9d9d9",
      position: "relative",
    }),
    onDragEnd: () => {
      setTimeout(() => emit("codeChange"), 100);
    },
  });
});
</script>

<style scoped>
.editors-section {
  flex: 1;
  min-height: 0;
  display: flex;
}

/* Split.js 分割线样式 */
:deep(.gutter) {
  background-color: #e8e8e8 !important;
  border-left: 1px solid #d9d9d9 !important;
  border-right: 1px solid #d9d9d9 !important;
  cursor: col-resize !important;
  position: relative !important;
  /* 新增：限制分割条高度，避免超出编辑器 */
  height: calc(100% - 16px) !important;
  margin-top: 8px !important;
  margin-bottom: 8px !important;
  border-radius: 4px !important;
}

:deep(.gutter:hover) {
  background-color: #1890ff !important;
  transition: background-color 0.2s ease;
}

:deep(.gutter::before) {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 2px;
  background: #fff;
  border-radius: 1px;
  opacity: 0.7;
}

@media (max-width: 768px) {
  .editors-section {
    flex-direction: column;
    gap: 8px;
  }

  :deep(.gutter) {
    display: none !important;
  }
}
</style>
