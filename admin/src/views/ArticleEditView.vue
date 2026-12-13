<template>
  <div v-loading="loading">
    <div class="page-header">
      <div>
        <h2 class="page-title">{{ isEdit ? '编辑文章' : '新增文章' }}</h2>
        <p class="page-desc">
          {{ isEdit ? `文章 ID：${route.params.id}` : '标题、正文必填；草稿可随时保存，发布后才对移动端可见' }}
        </p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()">返回</el-button>
        <el-button type="primary" :loading="saving" @click="onSubmit">保存</el-button>
      </div>
    </div>

    <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
      <div class="edit-grid">
        <div class="page-card main-card">
          <el-form-item label="标题" prop="title">
            <el-input v-model="form.title" maxlength="100" show-word-limit placeholder="请输入文章标题" />
          </el-form-item>

          <el-form-item label="摘要" prop="summary">
            <el-input
              v-model="form.summary"
              type="textarea"
              :rows="2"
              maxlength="300"
              show-word-limit
              placeholder="一句话说明这篇文章解决什么问题，会显示在列表卡片上"
            />
          </el-form-item>

          <el-form-item label="正文" prop="content">
            <el-input
              v-model="form.content"
              type="textarea"
              :rows="16"
              placeholder="支持纯文本，段落之间空一行。发布前请确认已附免责声明。"
            />
            <div class="editor-foot">
              <span class="text-muted mono">字数：{{ (form.content || '').length }}</span>
              <el-button link type="primary" :icon="DocumentAdd" @click="appendDisclaimer">
                插入免责声明
              </el-button>
            </div>
          </el-form-item>
        </div>

        <div class="side-col">
          <div class="page-card">
            <h3 class="side-title">发布设置</h3>

            <el-form-item label="所属分类" prop="category_id">
              <el-select v-model="form.category_id" placeholder="请选择分类" style="width: 100%">
                <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>

            <el-form-item label="状态">
              <el-radio-group v-model="form.status">
                <el-radio-button value="draft">草稿</el-radio-button>
                <el-radio-button value="published">发布</el-radio-button>
                <el-radio-button value="offline">下线</el-radio-button>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="来源">
              <el-input v-model="form.source" placeholder="如：中国居民膳食指南（2022）" />
            </el-form-item>

            <el-form-item label="AI 生成内容标识">
              <div class="switch-row">
                <el-switch v-model="form.ai_generated" :active-value="1" :inactive-value="0" />
                <span class="switch-hint">
                  {{ form.ai_generated ? '移动端将展示「AI 生成」标识' : '纯人工创作' }}
                </span>
              </div>
            </el-form-item>
          </div>

          <div class="page-card">
            <h3 class="side-title">封面图</h3>
            <el-upload
              class="cover-upload"
              :show-file-list="false"
              :http-request="uploadCover"
              accept="image/*"
            >
              <div v-if="form.cover_url" class="cover-preview">
                <img :src="form.cover_url" alt="封面预览" />
                <span class="cover-mask">点击更换</span>
              </div>
              <div v-else class="cover-empty">
                <el-icon><Plus /></el-icon>
                <span>上传封面</span>
              </div>
            </el-upload>
            <el-input v-model="form.cover_url" size="small" placeholder="或直接填写图片地址" class="url-input" />
            <p class="tip">
              AIGC 生成的封面需保留「AI生成」标识，请勿裁掉水印。
            </p>
          </div>

          <div class="page-card">
            <h3 class="side-title">多媒体素材</h3>
            <el-form-item label="AI 配音（mp3）">
              <el-input v-model="form.audio_url" placeholder="/uploads/audio/xxx.mp3" />
            </el-form-item>
            <el-form-item label="数字人视频（mp4）">
              <el-input v-model="form.video_url" placeholder="/uploads/video/xxx.mp4" />
            </el-form-item>
            <p class="tip">留空表示不使用多媒体素材。</p>
          </div>
        </div>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Plus, DocumentAdd } from '@element-plus/icons-vue';
import { createArticle, getArticle, updateArticle } from '../api/article';
import { getCategories, uploadFile } from '../api/content';

const route = useRoute();
const router = useRouter();

const formRef = ref(null);
const loading = ref(false);
const saving = ref(false);
const categories = ref([]);

const isEdit = computed(() => !!route.params.id);

const form = reactive({
  title: '',
  summary: '',
  content: '',
  cover_url: '',
  audio_url: '',
  video_url: '',
  category_id: null,
  source: '',
  ai_generated: 0,
  status: 'draft',
});

const rules = {
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度为 2-100 个字符', trigger: 'blur' },
  ],
  content: [
    { required: true, message: '请输入正文', trigger: 'blur' },
    { min: 10, message: '正文至少 10 个字符', trigger: 'blur' },
  ],
  category_id: [{ required: true, message: '请选择分类', trigger: 'change' }],
};

const DISCLAIMER = '\n\n本文为健康科普内容，不能替代医生的诊断与治疗建议。';

function appendDisclaimer() {
  if (form.content.includes('不能替代医生的诊断与治疗建议')) {
    ElMessage.info('正文中已有免责声明');
    return;
  }
  form.content += DISCLAIMER;
}

async function uploadCover(options) {
  try {
    const data = await uploadFile(options.file);
    form.cover_url = data.url;
    ElMessage.success('封面上传成功');
  } catch {
    /* 拦截器已提示 */
  }
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  saving.value = true;
  try {
    const payload = { ...form, cover_url: form.cover_url || null };
    if (isEdit.value) {
      await updateArticle(route.params.id, payload);
      ElMessage.success('保存成功');
    } else {
      await createArticle(payload);
      ElMessage.success('创建成功');
    }
    router.push('/articles');
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  loading.value = true;
  try {
    categories.value = await getCategories();
    if (isEdit.value) {
      const data = await getArticle(route.params.id);
      Object.assign(form, {
        title: data.title,
        summary: data.summary || '',
        content: data.content,
        cover_url: data.cover_url || '',
        audio_url: data.audio_url || '',
        video_url: data.video_url || '',
        category_id: data.category_id,
        source: data.source || '',
        ai_generated: data.ai_generated,
        status: data.status,
      });
    } else if (categories.value.length) {
      form.category_id = categories.value[0].id;
    }
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.header-actions {
  display: flex;
  gap: 10px;
}

.edit-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 14px;
  align-items: start;
}

.main-card {
  padding-bottom: 8px;
}

.side-col {
  display: grid;
  gap: 14px;
}

.side-title {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 14px;
}

.editor-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-top: 6px;
}

.switch-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.switch-hint {
  font-size: 12px;
  color: var(--hk-muted);
}

.cover-upload {
  display: block;
  width: 100%;
}

.cover-preview {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--hk-border);
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.cover-mask {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(15, 23, 25, 0.45);
  color: #fff;
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.2s;
}

.cover-preview:hover .cover-mask {
  opacity: 1;
}

.cover-empty {
  width: 100%;
  aspect-ratio: 4 / 3;
  border: 1px dashed #cbd7db;
  border-radius: 8px;
  display: grid;
  place-items: center;
  gap: 6px;
  color: #8b99a3;
  font-size: 12px;
  background: #fafcfc;
}

.url-input {
  margin-top: 8px;
}

.tip {
  margin: 10px 0 0;
  font-size: 11px;
  line-height: 1.7;
  color: #98a6b0;
}

@media (max-width: 1100px) {
  .edit-grid {
    grid-template-columns: 1fr;
  }
}
</style>
