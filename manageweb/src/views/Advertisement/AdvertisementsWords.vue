<template>
  <div class="advertisements-container">
    <!-- 筛选条件 -->
    <el-card shadow="hover" class="filter-card">
      <div class="filter-header">
        <h3>活动文字管理</h3>
        <el-button type="primary" @click="addAdvertisement">
          <el-icon><Plus /></el-icon>
          新增活动文字
        </el-button>
      </div>
      <el-form :model="searchForm" inline>
        <el-form-item label="活动文字名称">
          <el-input v-model="searchForm.adName" placeholder="请输入活动文字名称" style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 活动文字列表 -->
    <el-card shadow="hover" class="advertisements-card">
      <div class="table-container">
        <el-table :data="advertisementsList" stripe style="width: 100%">
          <el-table-column label="序号" width="100" >
            <template #default="scope">
              {{ pagination.pageSize * (pagination.currentPage - 1) + scope.$index + 1 }}
            </template>
          </el-table-column>
          <!-- <el-table-column prop="aiName" label="活动文字名称" /> -->
          <el-table-column prop="gcImage" label="活动文字" >
            <template #default="scope">
              <div class="ad-text-preview">{{ scope.row.gcImage || '--' }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" >
            <template #default="scope">
              <span v-if="scope.row.createTime">
                {{ dayjs(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') }}
              </span>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <el-table-column prop="operateTime" label="操作时间" >
            <template #default="scope">
              <span v-if="scope.row.operateTime">
                {{ dayjs(scope.row.operateTime).format('YYYY-MM-DD HH:mm:ss') }}
              </span>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button type="primary" size="small" @click="editAdvertisement(scope.row)">编辑</el-button>
              <el-button type="danger" size="small" @click="deleteAdvertisement(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑活动文字对话框 -->
    <el-dialog
      v-model="advertisementDialogVisible"
      :title="isEditMode ? '编辑活动文字' : '新增活动文字'"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="advertisementFormRef"
        :model="advertisementForm"
        :rules="advertisementFormRules"
        label-width="120px"
      >
        <!-- <el-form-item label="活动文字名称" prop="aiName">
          <el-input v-model="advertisementForm.aiName" placeholder="请输入活动文字名称" />
        </el-form-item> -->
        <el-form-item label="活动文字" prop="gcImage">
          <el-input
            v-model="advertisementForm.gcImage"
            type="textarea"
            :rows="4"
            placeholder="请输入活动文字"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeAdvertisementDialog">取消</el-button>
          <el-button type="primary" @click="saveAdvertisement">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { getAdvertList, saveAdvert, deleteAdvert } from '../../api/advertisement'
import { getGoodsCategoryList } from '../../api/goodsCategory'

// 搜索表单
const searchForm = reactive({
  adName: '',
})

// 活动文字列表数据
const advertisementsList = ref<any[]>([])

// 分类列表数据
const categoriesList = ref<any[]>([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 新增/编辑活动文字对话框
const advertisementDialogVisible = ref(false)
const isEditMode = ref(false)
const advertisementFormRef = ref<FormInstance | null>(null)

// 活动文字表单数据
const advertisementForm = reactive({
  aiId: '',
  aiName: 'test',
  aiType: 'font',
  gcId: '',
  gcName: '',
  gcImage: ''
})

// 活动文字表单验证规则
const advertisementFormRules = reactive<FormRules>({
  gcImage: [
    { required: true, message: '请输入活动文字', trigger: 'blur' },
    { min: 1, max: 200, message: '活动文字长度在 1 到 200 个字符', trigger: 'blur' }
  ]
})

// 获取分类列表
const fetchCategories = async () => {
  try {
    const params = {
      pageSize: 1000,  
      pageNumber: 1
    }
    
    const response = await getGoodsCategoryList(params)
    if (response.success && response.code === '0') {
      const data = Array.isArray(response.data.data) ? response.data.data : Array.isArray(response.data) ? response.data : []
      categoriesList.value = data
      // console.log("分类数据:", categoriesList.value)
    } else {
      ElMessage.error('获取分类列表失败：' + response.message)
    }
  } catch (error: any) {
    console.error('获取分类列表失败:', error)
    ElMessage.error('获取分类列表失败：' + error.message)
  }
}

// 获取活动文字列表
const fetchAdvertisements = async () => {
  try {
    const params = {
      adName: searchForm.adName,
      pageSize: pagination.pageSize,
      pageNumber: pagination.currentPage
    }
    // console.log('活动文字请求参数:', params)
    const response = await getAdvertList(params)
    // console.log('活动文字响应:', response)
    if (response.success && response.code === '0') {
      // 获取活动文字数据
      const ads = Array.isArray(response.data.data) ? response.data.data : []
      // console.log("活动文字数据:", ads)
      
      // 为每个活动文字添加分类名称
      const adsWithCategoryNames = ads.map((ad: any) => {
        const category = categoriesList.value.find(cat => cat.gcId === ad.gcId)
        return {
          ...ad,
          categoryName: category ? category.gcName : '未分类'
        }
      })
      // console.log("活动文字分类数据:", adsWithCategoryNames);
      
      advertisementsList.value = adsWithCategoryNames
      pagination.total = response.total || 0
    } else {
      ElMessage.error('获取活动文字列表失败：' + response.message)
    }
  } catch (error: any) {
    console.error('获取活动文字列表失败:', error)
    ElMessage.error('获取活动文字列表失败：' + error.message)
  }
}

// 页面加载时获取活动文字列表和分类列表
onMounted(async () => {
  // 先获取分类列表
  await fetchCategories()
  // 然后获取活动文字列表
  fetchAdvertisements()
})

// 新增活动文字
const addAdvertisement = () => {
  isEditMode.value = false
  // 重置表单数据
  Object.assign(advertisementForm, {
    aiId: '',
    aiName: 'test',
    aiType: 'font',
    gcId: '',
    gcName: '',
    gcImage: ''
  })
  // 重置表单验证状态
  if (advertisementFormRef.value) {
    advertisementFormRef.value.resetFields()
  }
  // 打开对话框
  advertisementDialogVisible.value = true
}

// 查询
const handleSearch = () => {
  // 重置当前页为第1页
  pagination.currentPage = 1
  // 调用获取活动文字列表函数
  fetchAdvertisements()
}

// 重置表单
const resetForm = () => {
  Object.assign(searchForm, {
    adName: ''
  })
  ElMessage.info('表单已重置')
  // 重置当前页为第1页
  pagination.currentPage = 1
  // 调用获取活动文字列表函数
  fetchAdvertisements()
}

// 编辑活动文字
const editAdvertisement = (row: any) => {
  isEditMode.value = true
  // 填充表单数据
  Object.assign(advertisementForm, {
    aiId: row.aiId || '',
    aiName: row.aiName || 'test',
    aiType: 'font',
    gcId: row.gcId || '',
    gcName: row.gcName || '',
    gcImage: row.gcImage || ''
  })
  
  // 重置表单验证状态
  if (advertisementFormRef.value) {
    advertisementFormRef.value.resetFields()
  }
  
  // 打开对话框
  advertisementDialogVisible.value = true
}

// 处理分类选择变化
// const handleCategoryChange = (gcId: string | number) => {
//   // 根据选择的分类ID查找分类名称
//   const selectedCategory = categoriesList.value.find((cat: any) => cat.gcId === gcId)
//   advertisementForm.gcName = selectedCategory ? selectedCategory.gcName : ''
// }

// 关闭活动文字对话框
const closeAdvertisementDialog = () => {
  advertisementDialogVisible.value = false
  // 重置表单数据
  Object.assign(advertisementForm, {
    aiId: '',
    aiName: 'test',
    aiType: 'font',
    gcId: '',
    gcName: '',
    gcImage: ''
  })
}

// 保存活动文字
const saveAdvertisement = async () => {
  // 表单验证
  if (advertisementFormRef.value) {
    await advertisementFormRef.value.validate(async (valid) => {
      if (valid) {
        try {
          // 构建请求参数
          const params = {
            ...advertisementForm
          }
          
          // console.log("保存活动文字参数:", JSON.stringify(params, null, 2));
          // 调用API保存活动文字
          const response = await saveAdvert(params)
          // console.log("保存活动文字响应:", response)
          if (response.success && response.code === '0') {
            ElMessage.success(isEditMode.value ? '活动文字修改成功' : '活动文字新增成功')
            // 关闭对话框
            advertisementDialogVisible.value = false
            // 重新获取活动文字列表
            fetchAdvertisements()
          } else {
            ElMessage.error(isEditMode.value ? '活动文字修改失败：' + response.message : '活动文字新增失败：' + response.message)
          }
        } catch (error: any) {
          // console.error('保存活动文字失败:', error)
          ElMessage.error('保存活动文字失败：' + error.message)
        }

        if (advertisementFormRef.value) {
          advertisementFormRef.value.resetFields()
        }

      }
    })
  }
}

// 删除活动文字
const deleteAdvertisement = (row: any) => {
  ElMessageBox.confirm(`确定要删除活动文字 ${row.aiName} 吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      // 构建请求参数
      const params = {
        aiId: row.aiId
      }
      
      // 调用API删除活动文字
      const response = await deleteAdvert(params)
      if (response.success && response.code === '0') {
        ElMessage.success('活动文字已删除')
        // 重新获取活动文字列表
        fetchAdvertisements()
      } else {
        ElMessage.error('活动文字删除失败：' + response.message)
      }
    } catch (error: any) {
      console.error('删除活动文字失败:', error)
      ElMessage.error('删除活动文字失败：' + error.message)
    }
  }).catch(() => {
    // 取消删除
  })
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  // 调用获取活动文字列表函数
  fetchAdvertisements()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  // 调用获取活动文字列表函数
  fetchAdvertisements()
}
</script>

<style scoped>
.advertisements-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.filter-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.advertisements-card {
  display: flex;
  flex-direction: column;
}

.table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 20px;
}

.ad-text-preview {
  white-space: normal;
  word-break: break-all;
  line-height: 1.4;
  max-height: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
