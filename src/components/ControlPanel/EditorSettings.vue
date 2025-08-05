<template>
  <a-modal
    v-model:open="visible"
    title="编辑器设置"
    width="650px"
    @ok="handleSave"
    ok-text="确定"
    cancel-text="取消"
    @cancel="handleCancel"
  >
    <a-tabs v-model:activeKey="activeTab">
      <a-tab-pane key="editor" tab="编辑器">
        <a-form :model="formData" layout="vertical">
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="字体大小">
                <a-slider
                  v-model:value="formData.fontSize"
                  :min="12"
                  :max="24"
                  :marks="{ 12: '12px', 16: '16px', 20: '20px', 24: '24px' }"
                />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="行高">
                <a-slider
                  v-model:value="formData.lineHeight"
                  :min="16"
                  :max="32"
                  :marks="{
                    16: '16px',
                    20: '20px',
                    24: '24px',
                    28: '28px',
                    32: '32px',
                  }"
                />
              </a-form-item>
            </a-col>
          </a-row>

          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="编辑器主题">
                <a-select v-model:value="formData.theme" style="width: 100%">
                  <a-select-option value="vs">Light</a-select-option>
                  <a-select-option value="vs-dark">Dark</a-select-option>
                  <a-select-option value="hc-black"
                    >High Contrast</a-select-option
                  >
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="Tab大小">
                <a-input-number
                  v-model:value="formData.tabSize"
                  :min="2"
                  :max="8"
                  style="width: 100%"
                />
              </a-form-item>
            </a-col>
          </a-row>

          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item>
                <a-checkbox v-model:checked="formData.wordWrap">
                  自动换行
                </a-checkbox>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item>
                <a-checkbox v-model:checked="formData.minimap">
                  显示缩略图
                </a-checkbox>
              </a-form-item>
            </a-col>
          </a-row>

          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item>
                <a-checkbox v-model:checked="formData.lineNumbers">
                  显示行号
                </a-checkbox>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item>
                <a-checkbox v-model:checked="formData.folding">
                  代码折叠
                </a-checkbox>
              </a-form-item>
            </a-col>
          </a-row>

          <a-form-item label="自动保存间隔（秒）">
            <a-slider
              v-model:value="formData.autoSaveDelay"
              :min="0"
              :max="60"
              :marks="{ 0: '关闭', 5: '5s', 10: '10s', 30: '30s', 60: '60s' }"
            />
          </a-form-item>
        </a-form>
      </a-tab-pane>
      <a-tab-pane key="head" tab="动态头配置">
        <a-textarea
          v-model:value="localHeadConfig"
          :rows="8"
          placeholder="请输入 <head> 区域内容，如 meta/link/script 标签"
        />
      </a-tab-pane>
    </a-tabs>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from "vue";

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

interface Props {
  modelValue: boolean;
  config: EditorConfig;
  headConfig: string;
}

interface Emits {
  (e: "update:modelValue", value: boolean): void;
  (e: "update:config", value: EditorConfig): void;
  (e: "save", value: EditorConfig): void;
  (e: "update:headConfig", value: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const visible = ref(props.modelValue);
const formData = reactive<EditorConfig>({ ...props.config });
const activeTab = ref("editor");
const localHeadConfig = ref(props.headConfig);
watch(
  () => props.headConfig,
  (val) => (localHeadConfig.value = val)
);
// 监听外部visible变化
watch(
  () => props.modelValue,
  (newVal) => {
    visible.value = newVal;
  }
);

// 监听内部visible变化
watch(visible, (newVal) => {
  emit("update:modelValue", newVal);
});

// 监听配置变化
watch(
  () => props.config,
  (newConfig) => {
    Object.assign(formData, newConfig);
  },
  { deep: true }
);

const handleSave = () => {
  emit("update:headConfig", localHeadConfig.value);
  emit("update:config", { ...formData });
  emit("save", { ...formData });
  visible.value = false;
};

const handleCancel = () => {
  // 恢复原始配置
  Object.assign(formData, props.config);
  visible.value = false;
};
</script>

<style scoped>
.ant-form-item {
  margin-bottom: 16px;
  padding: 0 7px;
}
</style>
