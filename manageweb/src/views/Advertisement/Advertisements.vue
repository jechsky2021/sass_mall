<template>
  <div class="advertisements-container">
    <!-- 筛选条件 -->
    <el-card shadow="hover" class="filter-card">
      <div class="filter-header">
        <h3>广告管理</h3>
        <el-button type="primary" @click="addAdvertisement">
          <el-icon><Plus /></el-icon>
          新增广告
        </el-button>
      </div>
      <el-form :model="searchForm" inline>
        <el-form-item label="广告名称">
          <el-input v-model="searchForm.adName" placeholder="请输入广告名称" style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 广告列表 -->
    <el-card shadow="hover" class="advertisements-card">
      <div class="table-container">
        <el-table :data="advertisementsList" stripe style="width: 100%">
          <el-table-column type="index" label="序号" width="80" />
          <el-table-column prop="aiName" label="广告名称" width="180" />
          <el-table-column prop="aiType" label="广告类型" width="120">
            <template #default="scope">
              <el-tag type="info" v-if="scope.row.aiType === 'index'">首页轮播图</el-tag>
              <el-tag type="success" v-else-if="scope.row.aiType === 'category'">分类</el-tag>
              <el-tag type="warning" v-else>{{ scope.row.aiType }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="gcId" label="分类ID" width="100" />
          <el-table-column prop="gcName" label="分类名称" width="180" />
          <el-table-column prop="gcImage" label="广告图片" width="120">
            <template #default="scope">
              <el-image :src="scope.row.gcImage" fit="cover" style="width: 60px; height: 60px" />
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

    <!-- 新增/编辑广告对话框 -->
    <el-dialog
      v-model="advertisementDialogVisible"
      :title="isEditMode ? '编辑广告' : '新增广告'"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="advertisementFormRef"
        :model="advertisementForm"
        :rules="advertisementFormRules"
        label-width="120px"
      >
        <el-form-item label="广告名称" prop="aiName">
          <el-input v-model="advertisementForm.aiName" placeholder="请输入广告名称" />
        </el-form-item>
        <el-form-item label="广告类型" prop="aiType">
          <el-select v-model="advertisementForm.aiType" placeholder="请选择广告类型">
            <el-option label="首页轮播图" value="index" />
            <el-option label="分类" value="category" />
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="分类" prop="gcId" v-if="advertisementForm.aiType === 'category'">
          <el-select v-model="advertisementForm.gcId" placeholder="请选择分类" @change="handleCategoryChange">
            <el-option
              v-for="category in categoriesList"
              :key="category.gcId"
              :label="category.gcName"
              :value="category.gcId"
            />
          </el-select>
        </el-form-item> -->
        <el-form-item label="广告图片" prop="gcImage">
          <el-upload
            v-model:file-list="advertisementImageList"
            action="#"
            list-type="picture"
            :auto-upload="true"
            :show-file-list="true"
            :before-upload="beforeUploadAdvertisementImage"
          >
            <el-button type="primary">
              <el-icon><Plus /></el-icon>
              上传广告图片
            </el-button>
          </el-upload>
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
import { ElMessage, ElMessageBox, FormInstance, FormRules, UploadFile } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { getAdvertList, saveAdvert, deleteAdvert } from '../../api/advertisement'
import { getGoodsCategoryList } from '../../api/goodsCategory'
import { saveGoodsPic } from '../../api/files'
import { pictureServerBaseUrl } from '../../utils/axios'

const baseImgFolder = JSON.parse(localStorage.getItem('userInfo') || '{}').wechatCode || ''

// 搜索表单
const searchForm = reactive({
  adName: '',
})

// 广告列表数据
const advertisementsList = ref<any[]>([])

// 分类列表数据
const categoriesList = ref<any[]>([])

// 图片文件列表
const advertisementImageList = ref<UploadFile[]>([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 新增/编辑广告对话框
const advertisementDialogVisible = ref(false)
const isEditMode = ref(false)
const advertisementFormRef = ref<FormInstance | null>(null)

// 广告表单数据
const advertisementForm = reactive({
  aiId: '',
  aiName: '',
  aiType: 'index',
  gcId: '',
  gcName: '',
  gcImage: ''
})

// 广告表单验证规则
const advertisementFormRules = reactive<FormRules>({
  aiName: [
    { required: true, message: '请输入广告名称', trigger: 'blur' },
    { min: 1, max: 50, message: '广告名称长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  aiType: [
    { required: true, message: '请选择广告类型', trigger: 'change' }
  ],
  gcId: [
    { required: true, message: '请输入分类ID', trigger: 'blur' }
  ],
  gcImage: [
    { required: true, message: '请输入广告图片地址', trigger: 'blur' }
  ]
})

// 广告图片上传前处理
const beforeUploadAdvertisementImage = (file: any) => {
  // 验证文件类型和大小
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isJPG) {
    ElMessage.error('只能上传 JPG/PNG 格式的图片')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB')
    return false
  }
  
  // 使用FileReader将图片转换为二进制数据
  const reader = new FileReader()
  reader.onload = (e) => {
    // 将二进制数据保存到form中
    advertisementForm.gcImage = (e.target?.result as string) || ''
    // console.log("广告图片上传成功:", advertisementForm.gcImage)
    
    // 更新文件列表以实现回显
    advertisementImageList.value = [{
      name: file.name,
      status: 'success',
      uid: Date.now(),
      url: (e.target?.result as string) || ''
    }]
  }
  reader.readAsDataURL(file)
  return false // 阻止默认上传行为
}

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

// 获取广告列表
const fetchAdvertisements = async () => {
  try {
    const params = {
      adName: searchForm.adName,
      pageSize: pagination.pageSize,
      pageNumber: pagination.currentPage
    }
    // console.log('广告请求参数:', params)
    const response = await getAdvertList(params)
    // console.log('广告响应:', response)
    if (response.success && response.code === '0') {
      // 获取广告数据
      const ads = Array.isArray(response.data.data) ? response.data.data : []
      // console.log("广告数据:", ads)
      // 为每个广告添加分类名称
      const adsWithCategoryNames = ads.map((ad: any) => {
        // 查找对应的分类
        const category = categoriesList.value.find((cat: any) => cat.gcId === ad.gcId)
        return {
          ...ad,
          gcName: category ? category.gcName : ''
        }
      })
      // console.log("广告分类数据:", adsWithCategoryNames);

      adsWithCategoryNames.map((ad: any) => {
        ad.gcImage = `${pictureServerBaseUrl}${ad.gcImage}`
      })
      
      advertisementsList.value = adsWithCategoryNames
      pagination.total = response.total || 0
    } else {
      ElMessage.error('获取广告列表失败：' + response.message)
    }
  } catch (error: any) {
    // console.error('获取广告列表失败:', error)
    ElMessage.error('获取广告列表失败：' + error.message)
  }
}

// 页面加载时获取广告列表和分类列表
onMounted(async () => {
  // 先获取分类列表
  await fetchCategories()
  // 然后获取广告列表
  fetchAdvertisements()
})

// 新增广告
const addAdvertisement = () => {
  isEditMode.value = false
  // 重置表单数据
  Object.assign(advertisementForm, {
    aiId: '',
    aiName: '',
    aiType: 'index',
    gcId: '',
    gcName: '',
    gcImage: ''
  })
  // 重置图片列表
  advertisementImageList.value = []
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
  // 调用获取广告列表函数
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
  // 调用获取广告列表函数
  fetchAdvertisements()
}

// 编辑广告
const editAdvertisement = (row: any) => {
  isEditMode.value = true
  // 填充表单数据
  Object.assign(advertisementForm, {
    aiId: row.aiId || '',
    aiName: row.aiName || '',
    aiType: row.aiType || 'index',
    gcId: row.gcId || '',
    gcName: row.gcName || '',
    gcImage: row.gcImage || ''
  })
  
  // 初始化广告图片文件列表
  advertisementImageList.value = []
  if (advertisementForm.gcImage) {
    advertisementImageList.value = [{
      uid: row.aiId,
      name: '广告图片',
      status: 'success',
      url: advertisementForm.gcImage
    }]
  }
  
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

// 关闭广告对话框
const closeAdvertisementDialog = () => {
  advertisementDialogVisible.value = false
  // 重置表单数据和图片列表
  Object.assign(advertisementForm, {
    aiId: '',
    aiName: '',
    aiType: 'index',
    gcId: '',
    gcName: '',
    gcImage: ''
  })
  // 重置图片列表
  advertisementImageList.value = []
}

// 保存广告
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
          
          // 上传广告图片（如果是base64格式）
          if (params.gcImage?.includes('data:image')) {
            const request = {
              fileName: `${baseImgFolder}\/${Date.now().toString()}`,
              base64Str: params.gcImage
            }
            // console.log("广告图片上传请求:", request);
            const imageResponse = await saveGoodsPic(request)
            // console.log("广告图片上传响应:", imageResponse);
            if (imageResponse.code === '0') {
              params.gcImage = `${imageResponse.data}`
              // console.log("广告图片上传后地址:", params.gcImage);
            } else {
              ElMessage.error('广告图片上传失败')
              return // 图片上传失败，停止执行
            }
          }
          
          // console.log("保存广告参数:", JSON.stringify(params, null, 2));
          // 调用API保存广告
          const response = await saveAdvert(params)
          // console.log("保存广告响应:", response)
          if (response.success && response.code === '0') {
            ElMessage.success(isEditMode.value ? '广告修改成功' : '广告新增成功')
            // 关闭对话框
            advertisementDialogVisible.value = false
            // 重新获取广告列表
            fetchAdvertisements()
          } else {
            ElMessage.error(isEditMode.value ? '广告修改失败：' + response.message : '广告新增失败：' + response.message)
          }
        } catch (error: any) {
          console.error('保存广告失败:', error)
          ElMessage.error('保存广告失败：' + error.message)
        }

        if (advertisementFormRef.value) {
          advertisementFormRef.value.resetFields()
        }

      }
    })
  }
}

// 删除广告
const deleteAdvertisement = (row: any) => {
  ElMessageBox.confirm(`确定要删除广告 ${row.aiName} 吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      // 构建请求参数
      const params = {
        aiId: row.aiId
      }
      
      // 调用API删除广告
      const response = await deleteAdvert(params)
      if (response.success && response.code === '0') {
        ElMessage.success('广告已删除')
        // 重新获取广告列表
        fetchAdvertisements()
      } else {
        ElMessage.error('广告删除失败：' + response.message)
      }
    } catch (error: any) {
      console.error('删除广告失败:', error)
      ElMessage.error('删除广告失败：' + error.message)
    }
  }).catch(() => {
    // 取消删除
  })
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  // 调用获取广告列表函数
  fetchAdvertisements()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  // 调用获取广告列表函数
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
</style>
