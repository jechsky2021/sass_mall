<template>
  <div class="categories-container">
    <!-- 筛选条件 -->
    <el-card shadow="hover" class="filter-card">
      <div class="filter-header">
        <h3>分类管理</h3>
        <el-button type="primary" @click="addCategory">
          <el-icon><Plus /></el-icon>
          新增分类
        </el-button>
      </div>
      <el-form :model="searchForm" inline>
        <el-form-item label="分类名称">
          <el-input v-model="searchForm.gcName" placeholder="请输入分类名称" style="width: 200px" />
        </el-form-item>
        <!-- <el-form-item label="分类状态">
          <el-select v-model="searchForm.status" placeholder="请选择分类状态" style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="启用" value="启用" />
            <el-option label="禁用" value="禁用" />
          </el-select>
        </el-form-item> -->
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 分类列表 -->
    <el-card shadow="hover" class="categories-card">
      <div class="table-container">
        <el-table :data="categoriesList" stripe style="width: 100%">
          <el-table-column label="序号" width="100" >
            <template #default="scope">
              {{ pagination.pageSize * (pagination.currentPage - 1) + scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column prop="gcName" label="分类名称"  />
          <el-table-column prop="gcImage" label="分类图片" >
            <template #default="scope">
              <el-image
                v-if="scope.row.gcImage"
                :src="scope.row.gcImage || ''"
                :fit="'cover'"
                style="width: 40px; height: 40px;"
              />
              <span v-else>无图片</span>
            </template>
          </el-table-column>
          <el-table-column prop="gcSort" label="排序"  />
          <el-table-column prop="gcState" label="状态" >
            <template #default="scope">
              <!-- 使用布尔值替代字符串值，更符合ElSwitch的默认行为 -->
              <el-switch v-model="scope.row.gcState"  />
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
          <el-table-column label="操作"  fixed="right">
            <template #default="scope">
              <el-button size="small" @click="editCategory(scope.row)">编辑</el-button>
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
  </div>

  <!-- 分类表单对话框 -->
  <el-dialog
    v-model="categoryDialogVisible"
    :title="isEditMode ? '编辑分类' : '新增分类'"
    width="50%"
    @close="handleDialogClose"
  >
    <el-form
      ref="categoryFormRef"
      :model="categoryForm"
      :rules="categoryFormRules"
      label-position="top"
    >
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="分类名称" prop="gcName">
              <el-input v-model="categoryForm.gcName" placeholder="请输入分类名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="gcSort">
              <el-input-number
                v-model="categoryForm.gcSort"
                :min="0"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="gcState">
              <el-select v-model="categoryForm.gcState" placeholder="请选择分类状态" style="width: 100%">
                <el-option label="可用" value="1" />
                <el-option label="不可用" value="0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="分类图片" prop="gcImage">
              <el-upload
                v-model:file-list="fileList"
                action="#"
                list-type="picture"
                :auto-upload="true"
                :show-file-list="true"
                :before-upload="beforeUploadCategoryImage"
              >
                <el-button type="primary">
                  <el-icon><Plus /></el-icon>
                  上传图片
                </el-button>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
      
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="categoryDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCategory">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, FormInstance, FormRules, UploadFile } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getGoodsCategoryList,saveGoodsCategory } from '../../api/goodsCategory'
import { saveGoodsPic } from '../../api/files'
import { pictureServerBaseUrl } from '../../utils/axios'
import dayjs from 'dayjs'

const baseImgFolder = JSON.parse(localStorage.getItem('userInfo') || '{}').wechatCode || ''

// 搜索表单
const searchForm = reactive({
  gcName: '',
  status: ''
})

// 分类列表数据
const categoriesList = ref<any[]>([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 分类表单对话框
const categoryDialogVisible = ref(false)
const isEditMode = ref(false)
const categoryFormRef = ref<FormInstance | null>(null)

// 分类表单数据
const categoryForm = reactive({
  gcId: '',
  gcName: '',
  gcSort: 0,
  gcState: '1',
  gcImage: ''
})

// 分类表单验证规则
const categoryFormRules = reactive<FormRules>({
  gcName: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 50, message: '分类名称长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  gcSort: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', min: 0, message: '排序值必须大于等于0', trigger: 'blur' }
  ],
  gcState: [
    { required: true, message: '请选择分类状态', trigger: 'change' }
  ]
})

// 文件列表
const fileList = ref<UploadFile[]>([])

// 获取分类列表
const fetchCategories = async () => {
  try {
    const params = {
      gcName: searchForm.gcName,
      //status: searchForm.status,
      pageSize: pagination.pageSize,
      pageNumber: pagination.currentPage
    }
   // console.log("分类列表请求params:", params)
    
    const response = await getGoodsCategoryList(params)
    // console.log("分类列表响应:", response)

    if (response.success && response.code === '0') {
      // 确保response.data是可迭代的数组
      const data = Array.isArray(response.data.data) ? response.data.data : []
      // 处理gcState字段，确保它是布尔值类型，匹配ElSwitch的默认行为
      // API返回的是int类型：1可用，0不可用
      const processedData = data.map((item: any) => ({
        ...item,
        gcState: item.gcState === 1, // 转换为布尔值，1为true，0为false
        gcImage: `${pictureServerBaseUrl}${item.gcImage}`
      }))
      // console.log('Processed data:', processedData)
      categoriesList.value = processedData
      pagination.total = response.data.count || 0
    } else {
      ElMessage.error('获取分类列表失败：' + response.message)
    }
  } catch (error: any) {
    console.error('获取分类列表失败:', error)
    ElMessage.error('获取分类列表失败：' + error.message)
  }
}

onMounted(() => {
// 页面加载时获取分类列表
fetchCategories()
})

// 新增分类
const addCategory = () => {
    isEditMode.value = false
    resetCategoryForm()
    categoryDialogVisible.value = true
}

// 查询
const handleSearch = () => {
  // 重置当前页为第1页
  pagination.currentPage = 1
  // 调用获取分类列表函数
  fetchCategories()
}

// 重置表单
const resetForm = () => {
  Object.assign(searchForm, {
    gcName: '',
    status: ''
  })
  // 重置当前页为第1页
  pagination.currentPage = 1
  // 调用获取分类列表函数
  fetchCategories()
}

// 重置分类表单
const resetCategoryForm = () => {
  categoryForm.gcId = ''
  categoryForm.gcName = ''
  categoryForm.gcSort = 0
  categoryForm.gcState = '1'
  categoryForm.gcImage = ''
  fileList.value = []
}


// 编辑分类
const editCategory = (row: any) => {
  isEditMode.value = true
  // 填充表单数据
  categoryForm.gcId = row.gcId
  categoryForm.gcName = row.gcName
  categoryForm.gcSort = row.gcSort || 0
  // row.gcState在列表中是布尔值，但API返回的是int类型
  // 我们需要将其转换为字符串用于表单的select组件
  categoryForm.gcState = (row.gcState === true ? 1 : 0).toString()
  categoryForm.gcImage = row.gcImage || ''
  
  // 清空文件列表
  fileList.value = []
  
  // 如果有已有的图片URL，将其转换为UploadFile对象添加到fileList中
  if (row.gcImage) {
    fileList.value = [{
      uid: row.gcId,
      name: '分类图片',
      status: 'success',
      url: row.gcImage || ''
    }]
  }
  
  categoryDialogVisible.value = true
}

// 对话框关闭处理
const handleDialogClose = () => {
  if (categoryFormRef.value) {
    categoryFormRef.value.resetFields()
  }
  // 清空文件列表
  fileList.value = []
  // 清空图片URL
  categoryForm.gcImage = ''
}

// 分类图片上传前处理
const beforeUploadCategoryImage = (file: any) => {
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
    categoryForm.gcImage = (e.target?.result as string) || ''
    //console.log("分类图片上传成功:", categoryForm.gcImage)
    
    // 更新文件列表以实现回显
    fileList.value = [{
      name: file.name,
      status: 'success',
      uid: Date.now(),
      url: (e.target?.result as string) || ''
    }]
  }
  reader.readAsDataURL(file)
  return false // 阻止默认上传行为
}

// 保存分类
const saveCategory = async () => {
  if (categoryFormRef.value) {
    await categoryFormRef.value.validate(async (valid) => {
      if (valid) {
        try {
          // 准备请求参数
          const params = {
            ...categoryForm,
            gcState: Number(categoryForm.gcState) // 转换为数字类型
          }
          
          // 上传分类图片（如果是base64格式）
          if (params.gcImage?.includes('data:image')) {
            const request = {
              fileName: `${baseImgFolder}\/${Date.now().toString()}`,
              base64Str: params.gcImage
            }
            // console.log("分类图片上传请求:", request);
            const imageResponse = await saveGoodsPic(request)
            // console.log("分类图片上传响应:", imageResponse);
            if (imageResponse.code === '0') {
              params.gcImage = `${imageResponse.data}`
              // console.log("分类图片上传后地址:", params.gcImage);
            } else {
              ElMessage.error('分类图片上传失败')
              return // 图片上传失败，停止执行
            }
          }
          
         // console.log('保存分类参数:', params)
          
          const response = await saveGoodsCategory(params)
          if (response.success && response.code === '0') {
            ElMessage.success(isEditMode.value ? '分类修改成功' : '分类新增成功')
            categoryDialogVisible.value = false
            fetchCategories() // 刷新分类列表
          } else {
            ElMessage.error(isEditMode.value ? '分类修改失败：' + response.message : '分类新增失败：' + response.message)
          }
        } catch (error: any) {
          //console.error('保存分类失败:', error)
          ElMessage.error('保存分类失败：' + error.message)
        }
      }
    })
  }
}

// 切换分类状态
// const handleStatusChange = (row: any) => {
//   console.log(`分类 ${row.gcName} 状态已变更为 ${row.gcState ? '可用' : '不可用'}`)
//   // 这里可以添加切换分类状态的逻辑，使用newStatus作为API请求参数
// }

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  // 调用获取分类列表函数
  fetchCategories()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  // 调用获取分类列表函数
  fetchCategories()
}
</script>

<style scoped>
.categories-container {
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

.categories-card {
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

/* 表单样式 */
.form-card {
  margin-bottom: 20px;
}

.form-card h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
}

.image-preview {
  margin-top: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
