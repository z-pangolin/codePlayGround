<template>
  <div class="online-editor">
    <!-- 控制栏 -->
    <ControlPanel
      v-model:html-type="htmlType"
      v-model:css-type="cssType"
      v-model:js-type="jsType"
      v-model:head-config="headConfig"
      v-model:editor-config="editorConfig"
      @update-preview="updatePreview"
    />

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 编辑器区域 -->
      <EditorsSection
        v-model:html-code="htmlCode"
        v-model:css-code="cssCode"
        v-model:js-code="jsCode"
        :html-type="htmlType"
        :css-type="cssType"
        :js-type="jsType"
        @code-change="updatePreview"
      />

      <!-- 预览区域 -->
      <PreviewSection ref="previewRef" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import ControlPanel from "../components/ControlPanel.vue";
import EditorsSection from "../components/EditorsSection.vue";
import PreviewSection from "../components/PreviewSection.vue";
import type { LanguageType, EditorConfig } from "../types/editor.ts";

// 响应式数据
const htmlCode = ref<string>("<h1>Hello World</h1>");
const cssCode = ref<string>("body { background: white; }");
const jsCode = ref<string>('console.log("Hello");');
const htmlType = ref<LanguageType>("html");
const cssType = ref<LanguageType>("css");
const jsType = ref<LanguageType>("javascript");
const headConfig = ref<string>("");
const previewRef = ref<InstanceType<typeof PreviewSection>>();

const editorConfig = ref<EditorConfig>({
  fontSize: 14,
  lineHeight: 20,
  theme: "vs",
  tabSize: 2,
  wordWrap: true,
  minimap: true,
  lineNumbers: true,
  folding: true,
  autoSaveDelay: 5,
});

// 更新预览
const updatePreview = (): void => {
  console.log(11);

  if (previewRef.value) {
    previewRef.value.updateContent({
      html: htmlCode.value,
      css: cssCode.value,
      js: jsCode.value,
      head: headConfig.value,
    });
  }
};

// 组件挂载后初始化
onMounted(() => {
  updatePreview();
});
</script>

<style scoped>
.online-editor {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}

.main-content {
  flex: 1;
  padding: 0 16px 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
  }
}
</style>
