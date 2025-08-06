<template>
  <div class="preview-section">
    <a-card
      class="preview-card"
      :bordered="false"
      :body-style="{ padding: 0, height: '100%' }"
    >
      <template #title>
        <a-space>
          <EyeOutlined style="color: #52c41a" />
          <span>预览</span>
        </a-space>
      </template>
      <div class="preview-container">
        <iframe ref="previewIframe" frameborder="0"></iframe>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { EyeOutlined } from "@ant-design/icons-vue";
import type { PreviewContent } from "../types/editor";

const previewIframe = ref<HTMLIFrameElement>();

// 更新预览内容
const updateContent = (content: PreviewContent): void => {
  if (!previewIframe.value) return;

  const iframe = previewIframe.value;
  const doc = iframe.contentDocument;

  if (!doc) return;

  // 清空原内容
  doc.documentElement.innerHTML = "";
  // 构建新的 html 结构
  const html = doc.createElement("html");
  const head = doc.createElement("head");
  head.innerHTML = content.head;
  const body = doc.createElement("body");
  body.innerHTML = content.html;
  // 插入 style
  const style = doc.createElement("style");
  style.textContent = content.css;
  body.appendChild(style);
  // 插入 script
  if (content.js && content.js.trim()) {
    const script = doc.createElement("script");
    script.textContent = content.js;
    body.appendChild(script);
  }
  html.appendChild(head);
  html.appendChild(body);
  doc.replaceChild(html, doc.documentElement);
};

// 暴露方法给父组件
defineExpose({
  updateContent,
});
</script>

<style scoped>
.preview-section {
  flex: 1;
  min-height: 0;
}

.preview-card {
  height: 100%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border-top: 3px solid #52c41a;
}

.preview-card:hover {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.preview-card :deep(.ant-card-head) {
  background: linear-gradient(135deg, #f6ffed 0%, #f0f9ff 100%);
  border-bottom: 1px solid #b7eb8f;
}

.preview-container {
  height: calc(100% - 57px);
  overflow: hidden;
}

.preview-container iframe {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .preview-container {
    height: 200px;
  }
}
</style>
