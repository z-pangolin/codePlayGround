<template>
  <a-card class="controls-card" :bordered="false">
    <a-space wrap>
      <a-select v-model:value="htmlType" style="width: 120px">
        <a-select-option value="html">HTML</a-select-option>
      </a-select>
      <a-select v-model:value="cssType" style="width: 120px">
        <a-select-option value="css">CSS</a-select-option>
        <a-select-option value="scss">SCSS</a-select-option>
        <a-select-option value="less">Less</a-select-option>
      </a-select>
      <a-select v-model:value="jsType" style="width: 140px">
        <a-select-option value="javascript">JavaScript</a-select-option>
        <a-select-option value="typescript">TypeScript</a-select-option>
      </a-select>
      <a-input
        v-model:value="headConfig"
        placeholder="动态head配置"
        style="width: 300px"
      />
      <a-button
        type="primary"
        @click="handleUpdatePreview"
        :icon="h(PlayCircleOutlined)"
      >
        更新预览
      </a-button>
      <!-- 新增设置按钮 -->
      <a-button
        @click="showSettings"
        :icon="h(SettingOutlined)"
        title="编辑器设置"
      >
        设置
      </a-button>
    </a-space>

    <!-- 设置弹窗组件 -->
    <EditorSettings
      v-model="settingsVisible"
      :config="editorConfig"
      @save="handleSaveSettings"
    />
  </a-card>
</template>

<script setup lang="ts">
import { computed, h, ref } from "vue";
import { PlayCircleOutlined, SettingOutlined } from "@ant-design/icons-vue";
import EditorSettings from "./ControlPanel/EditorSettings.vue";
import type { LanguageType, EditorConfig } from "../types/editor.ts";

interface Props {
  htmlType: LanguageType;
  cssType: LanguageType;
  jsType: LanguageType;
  headConfig: string;
  editorConfig: EditorConfig;
}

interface Emits {
  (e: "update:htmlType", value: LanguageType): void;
  (e: "update:cssType", value: LanguageType): void;
  (e: "update:jsType", value: LanguageType): void;
  (e: "update:headConfig", value: string): void;
  (e: "update:editorConfig", value: EditorConfig): void;
  (e: "updatePreview"): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 设置弹窗显示状态
const settingsVisible = ref(false);

// 双向绑定的计算属性
const htmlType = computed({
  get: () => props.htmlType,
  set: (value: LanguageType) => emit("update:htmlType", value),
});

const cssType = computed({
  get: () => props.cssType,
  set: (value: LanguageType) => emit("update:cssType", value),
});

const jsType = computed({
  get: () => props.jsType,
  set: (value: LanguageType) => emit("update:jsType", value),
});

const headConfig = computed({
  get: () => props.headConfig,
  set: (value: string) => emit("update:headConfig", value),
});

const editorConfig = computed({
  get: () => props.editorConfig,
  set: (value: EditorConfig) => emit("update:editorConfig", value),
});
// 处理更新预览
const handleUpdatePreview = (): void => {
  emit("updatePreview");
};
// 显示设置弹窗
const showSettings = (): void => {
  settingsVisible.value = true;
};

// 保存设置
const handleSaveSettings = (config: EditorConfig): void => {
  emit("update:editorConfig", config);
};
</script>

<style scoped>
.controls-card {
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}
</style>
