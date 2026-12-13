<template>
  <div>
    <div class="page-header">
      <div>
        <h2 class="page-title">轮播管理</h2>
        <p class="page-desc">移动端首页顶部轮播，按排序值升序展示，仅启用项可见</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增轮播</el-button>
    </div>

    <div v-loading="loading" class="banner-grid">
      <div v-for="b in list" :key="b.id" class="banner-card">
        <div class="banner-img">
          <img :src="b.image_url" :alt="b.title" />
          <el-tag v-if="!b.enabled" class="banner-off" size="small" type="info">已停用</el-tag>
        </div>
        <div class="banner-body">
          <p class="banner-title">{{ b.title }}</p>
          <p class="banner-meta">
            <span>排序 {{ b.sort_order }}</span>
            <span class="mono">{{ b.image_url.split('/').pop() }}</span>
          </p>
          <div class="banner-actions">
            <el-button link type="primary" size="small" @click="openDialog(b)">编辑</el-button>
            <el-button link type="danger" size="small" :disabled="!user.isSuper" @click="onDelete(b)">
              删除
            </el-button>
          </div>
        </div>
      </div>
      <p v-if="!list.length && !loading" class="text-muted">暂无轮播图</p>
    </div>

    <el-dialog v-model="dialogVisible" :title="editing ? '编辑轮播' : '新增轮播'" width="520px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" maxlength="100" placeholder="移动端会叠加显示在图片上" />
        </el-form-item>
        <el-form-item label="图片" prop="image_url">
          <el-upload :show-file-list="false" :http-request="onUpload" accept="image/*">
            <div v-if="form.image_url" class="upload-preview">
              <img :src="form.image_url" alt="预览" />
            </div>
            <el-button v-else :icon="Upload">上传图片</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort_order" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.enabled" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="onSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Upload } from '@element-plus/icons-vue';
import { createBanner, deleteBanner, getBanners, updateBanner, uploadFile } from '../api/content';
import { useUserStore } from '../stores/user';

const user = useUserStore();
const loading = ref(false);
const saving = ref(false);
const list = ref([]);
const dialogVisible = ref(false);
const editing = ref(null);
const formRef = ref(null);

const form = reactive({ title: '', image_url: '', sort_order: 0, enabled: 1 });
const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  image_url: [{ required: true, message: '请上传图片', trigger: 'change' }],
};

async function load() {
  loading.value = true;
  try {
    list.value = await getBanners();
  } finally {
    loading.value = false;
  }
}

function openDialog(b) {
  editing.value = b || null;
  Object.assign(
    form,
    b
      ? { title: b.title, image_url: b.image_url, sort_order: b.sort_order, enabled: b.enabled }
      : { title: '', image_url: '', sort_order: list.value.length + 1, enabled: 1 }
  );
  dialogVisible.value = true;
}

async function onUpload(options) {
  const data = await uploadFile(options.file);
  form.image_url = data.url;
  ElMessage.success('图片上传成功');
}

async function onSave() {
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  saving.value = true;
  try {
    if (editing.value) {
      await updateBanner(editing.value.id, { ...form });
      ElMessage.success('保存成功');
    } else {
      await createBanner({ ...form });
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    load();
  } finally {
    saving.value = false;
  }
}

async function onDelete(b) {
  try {
    await ElMessageBox.confirm(`确定删除轮播「${b.title}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    });
  } catch {
    return;
  }
  await deleteBanner(b.id);
  ElMessage.success('已删除');
  load();
}

onMounted(load);
</script>

<style scoped>
.banner-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 14px;
}

.banner-card {
  background: #fff;
  border: 1px solid var(--hk-border);
  border-radius: 10px;
  overflow: hidden;
}

.banner-img {
  position: relative;
  aspect-ratio: 16 / 9;
  background: #f3f6f7;
}

.banner-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.banner-off {
  position: absolute;
  top: 8px;
  right: 8px;
}

.banner-body {
  padding: 12px 14px 6px;
}

.banner-title {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 600;
}

.banner-meta {
  margin: 0;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--hk-muted);
}

.banner-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  border-top: 1px solid #f1f4f5;
  margin-top: 8px;
  padding-top: 4px;
}

.upload-preview {
  width: 200px;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--hk-border);
}

.upload-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
</style>
