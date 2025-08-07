<template>
  <div class="online-editor">
    <!-- 控制栏 -->
    <ControlPanel
      v-model:htmlType="htmlType"
      v-model:cssType="cssType"
      v-model:jsType="jsType"
      v-model:headConfig="headConfig"
      v-model:editorConfig="editorConfig"
      @update-preview="updatePreview"
    />

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 编辑器区域 -->
      <EditorsSection
        v-model:htmlCode="htmlCode"
        v-model:cssCode="cssCode"
        v-model:jsCode="jsCode"
        :htmlType="htmlType"
        :cssType="cssType"
        :jsType="jsType"
        :editorConfig="editorConfig"
        @code-change="handleCodeChange"
      />

      <!-- 预览区域 -->
      <PreviewSection ref="previewRef" />

      <!-- 自动保存状态指示器 -->
      <div v-if="lastSaveTime" class="save-status">
        最后保存: {{ lastSaveTime }}
        <span v-if="hasUnsavedChanges" class="unsaved-indicator">●</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from "vue";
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
const lastSaveTime = ref<string>("");
const hasUnsavedChanges = ref<boolean>(false);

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

// 防抖相关变量
// let autoSaveTimer: number | null = null;
let debounceTimer: number | null = null;
// const DEBOUNCE_DELAY = 500; // 防抖延迟时间（毫秒）

// 保存最后一次的代码状态，用于检测变化
const lastSavedState = ref({
  htmlCode: "",
  cssCode: "",
  jsCode: "",
  headConfig: "",
});

// 检查代码是否有变化
const hasCodeChanged = (): boolean => {
  return (
    htmlCode.value !== lastSavedState.value.htmlCode ||
    cssCode.value !== lastSavedState.value.cssCode ||
    jsCode.value !== lastSavedState.value.jsCode ||
    headConfig.value !== lastSavedState.value.headConfig
  );
};

// 更新最后保存的状态
const updateLastSavedState = (): void => {
  lastSavedState.value = {
    htmlCode: htmlCode.value,
    cssCode: cssCode.value,
    jsCode: jsCode.value,
    headConfig: headConfig.value,
  };
  hasUnsavedChanges.value = false;
};

// 防抖函数
const debounce = (func: Function) => {
  return (...args: any[]) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      func.apply(null, args);
    }, editorConfig.value.autoSaveDelay * 1000);
  };
};

// 保存到本地存储
const saveToLocalStorage = (
  saveType: "config" | "code" | "auto" = "auto"
): void => {
  try {
    const editorState = {
      htmlCode: htmlCode.value,
      cssCode: cssCode.value,
      jsCode: jsCode.value,
      htmlType: htmlType.value,
      cssType: cssType.value,
      jsType: jsType.value,
      headConfig: headConfig.value,
      editorConfig: editorConfig.value,
      timestamp: Date.now(),
    };

    localStorage.setItem(
      "codePlayground_autoSave",
      JSON.stringify(editorState)
    );
    lastSaveTime.value = new Date().toLocaleTimeString();

    // 更新最后保存的状态
    updateLastSavedState();

    const saveTypeText = {
      config: "配置保存",
      code: "代码保存",
      auto: "自动保存",
    }[saveType];

    console.log(`${saveTypeText}成功:`, lastSaveTime.value);
  } catch (error) {
    console.error("保存失败:", error);
  }
};

// 从本地存储加载
const loadFromLocalStorage = (): void => {
  try {
    const saved = localStorage.getItem("codePlayground_autoSave");
    if (saved) {
      const editorState = JSON.parse(saved);

      // 检查保存时间是否在合理范围内（24小时内）
      const now = Date.now();
      const savedTime = editorState.timestamp || 0;
      const hoursDiff = (now - savedTime) / (1000 * 60 * 60);

      if (hoursDiff <= 24) {
        htmlCode.value = editorState.htmlCode || htmlCode.value;
        cssCode.value = editorState.cssCode || cssCode.value;
        jsCode.value = editorState.jsCode || jsCode.value;
        htmlType.value = editorState.htmlType || htmlType.value;
        cssType.value = editorState.cssType || cssType.value;
        jsType.value = editorState.jsType || jsType.value;
        headConfig.value = editorState.headConfig || headConfig.value;

        if (editorState.editorConfig) {
          editorConfig.value = {
            ...editorConfig.value,
            ...editorState.editorConfig,
          };
        }

        // 更新最后保存的状态
        updateLastSavedState();

        lastSaveTime.value = new Date(savedTime).toLocaleTimeString();
        console.log("从本地存储恢复编辑器状态");
      }
    }
  } catch (error) {
    console.error("加载本地存储失败:", error);
  }
};

// 防抖保存函数（仅用于代码变化）
const debouncedCodeSave = debounce(() => {
  if (hasCodeChanged()) {
    saveToLocalStorage("code");
  }
});

// 立即保存配置
const saveConfigImmediately = (): void => {
  // 取消任何待执行的防抖保存
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  saveToLocalStorage("config");
};

// 设置自动保存定时器（只有在有未保存变化时才保存）
// const setupAutoSaveTimer = (): void => {
//   clearAutoSave();

//   const delay = (editorConfig.value.autoSaveDelay || 5) * 1000;
//   autoSaveTimer = setInterval(() => {
//     // 只有当代码发生变化时才执行自动保存
//     if (hasCodeChanged()) {
//       saveToLocalStorage("auto");
//     }
//   }, delay);

//   console.log(`自动保存定时器已设置，间隔: ${delay / 1000}秒`);
// };

// 清除自动保存
const clearAutoSave = (): void => {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
};

// 处理代码变化（带防抖）
const handleCodeChange = (): void => {
  // 立即更新预览
  updatePreview();

  // 标记有未保存的变化
  hasUnsavedChanges.value = true;

  // 防抖保存代码
  debouncedCodeSave();
};

// 手动保存
const manualSave = (): void => {
  // 取消防抖，立即保存
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }

  // 只有当代码发生变化时才保存
  if (hasCodeChanged()) {
    saveToLocalStorage("auto");
  }
};

// 更新预览
const updatePreview = (): void => {
  if (previewRef.value) {
    previewRef.value.updateContent({
      html: htmlCode.value,
      css: cssCode.value,
      js: jsCode.value,
      head: headConfig.value,
    });
  }
};

// 监听编辑器配置变化 - 立即保存
watch(
  editorConfig,
  (newConfig, oldConfig) => {
    // 首次加载时不触发保存
    if (oldConfig) {
      saveConfigImmediately();

      // 如果自动保存间隔改变，重新设置定时器
      // if (newConfig.autoSaveDelay !== oldConfig.autoSaveDelay) {
      //   setupAutoSaveTimer();
      // }
    }
  },
  { deep: true }
);

// 监听代码变化 - 防抖保存
watch(
  [htmlCode, cssCode, jsCode, headConfig],
  () => {
    hasUnsavedChanges.value = true;
    debouncedCodeSave();
  },
  { deep: true }
);

// 页面可见性变化处理
const handleVisibilityChange = (): void => {
  if (document.hidden) {
    // 页面隐藏时立即保存（如果有变化）
    manualSave();
  }
};

// 页面卸载前保存
const handleBeforeUnload = (): void => {
  manualSave();
};

// 组件挂载后初始化
onMounted(() => {
  // 加载保存的状态
  loadFromLocalStorage();

  // 等待下一个tick后更新预览和设置定时器
  nextTick(() => {
    updatePreview();
  });

  // 添加页面事件监听
  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("beforeunload", handleBeforeUnload);
});

// 组件卸载时清理
onUnmounted(() => {
  clearAutoSave();
  manualSave(); // 卸载前最后保存一次（如果有变化）

  // 移除事件监听
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  window.removeEventListener("beforeunload", handleBeforeUnload);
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
  position: relative;
}

.save-status {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 6px;
}

.unsaved-indicator {
  color: #ff6b6b;
  font-size: 16px;
  line-height: 1;
}

@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
  }
}
</style>
