<template>
  <div>
    <div class="page-header">
      <div>
        <h2 class="page-title">分类管理</h2>
        <p class="page-desc">分类下仍有文章时禁止删除，数据库外键与业务层双重校验</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增分类</el-button>
    </div>

    <div class="page-card">
      <el-table v-loading="loading" :data="list" style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="分类名称" min-width="160" />
        <el-table-column prop="icon" label="图标标识" width="140">
          <template #default="{ row }">
            <span class="mono text-muted">{{ row.icon || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="article_count" label="已发布文章" width="130" align="right" />
        <el-table-column prop="sort_order" label="排序" width="90" align="right" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDialog(row)">编辑</el-button>
            <el-button
              link
              type="danger"
              size="small"
              :disabled="!user.isSuper"
              @click="onDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editing ? '编辑分类' : '新增分类'" width="420px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" maxlength="50" placeholder="如：营养膳食" />
        </el-form-item>
        <el-form-item label="图标标识">
          <el-input v-model="form.icon" placeholder="英文标识，如 nutrition" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort_order" :min="0" :max="9999" />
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
import { Plus } from '@element-plus/icons-vue';
import { createCategory, deleteCategory, getCategories, updateCategory } from '../api/content';
import { useUserStore } from '../stores/user';

const user = useUserStore();
const loading = ref(false);
const saving = ref(false);
const list = ref([]);
const dialogVisible = ref(false);
const editing = ref(null);
const formRef = ref(null);

const form = reactive({ name: '', icon: '', sort_order: 0 });
const rules = { name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }] };

async function load() {
  loading.value = true;
  try {
    list.value = await getCategories(true);
  } finally {
    loading.value = false;
  }
}

function openDialog(row) {
  editing.value = row || null;
  Object.assign(form, row ? { name: row.name, icon: row.icon || '', sort_order: row.sort_order } : { name: '', icon: '', sort_order: 0 });
  dialogVisible.value = true;
}

async function onSave() {
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  saving.value = true;
  try {
    if (editing.value) {
      await updateCategory(editing.value.id, { ...form });
      ElMessage.success('保存成功');
    } else {
      await createCategory({ ...form });
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    load();
  } finally {
    saving.value = false;
  }
}

async function onDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除分类「${row.name}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    });
  } catch {
    return;
  }
  try {
    await deleteCategory(row.id);
    ElMessage.success('已删除');
    load();
  } catch {
    /* 后端会返回「该分类下还有 N 篇文章」 */
  }
}

onMounted(load);
</script>
