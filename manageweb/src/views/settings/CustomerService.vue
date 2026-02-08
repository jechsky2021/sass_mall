<template>
  <div class="customer-service-container">

    <!-- 客服电话列表 -->
    <el-card shadow="hover" class="settings-card">
      <div class="card-header">
        <h3 class="section-title">客服电话列表</h3>
        <el-button type="primary" @click="addCustomerService">
          <el-icon><Plus /></el-icon>
          新增客服电话
        </el-button>
      </div>
      
      <!-- 搜索 -->
      <el-form :model="searchForm" inline>
        <el-form-item label="客服信息">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入客服名称或电话"
            style="width: 300px"
            clearable
            @keyup.enter="loadCustomerServices"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadCustomerServices">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 列表 -->
      <el-table :data="customerServiceList" style="width: 100%" v-loading="loading">
        <el-table-column label="序号" width="100" >
          <template #default="scope">
            {{ pagination.pageSize * (pagination.currentPage - 1) + scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column prop="csiName" label="客服名称" />
        <el-table-column prop="csiPhone" label="电话号码" />
        <el-table-column prop="csiState" label="状态" >
          <template #default="scope">
            <el-tag :type="scope.row.csiState === 1 ? 'success' : 'info'" size="small">{{ scope.row.csiState === 1 ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" >
          <template #default="scope">
            {{ dayjs(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="editCustomerService(scope.row)" style="margin-right: 5px">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="deleteCustomerService(scope.row)" style="margin-right: 5px">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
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

    <!-- 编辑客服电话对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? '编辑客服电话' : '新增客服电话'"
      width="500px"
    >
      <el-form ref="editFormRef" :model="editForm" :rules="customerFormRules" label-width="100px">
        <el-form-item label="客服名称" prop="csiName">
          <el-input v-model="editForm.csiName" placeholder="请输入客服名称" clearable />
        </el-form-item>
        
        <el-form-item label="电话号码" prop="csiPhone">
          <el-input v-model="editForm.csiPhone" placeholder="请输入手机号或座机号" clearable />
        </el-form-item>
        
        <el-form-item label="状态" prop="csiState">
          <el-switch v-model="editForm.csiState" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveEdit">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, FormInstance, FormRules, ElIcon } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getCustomerServiceList, saveCustomerService,deleteCustomer } from '../../api/customerService'
import dayjs from 'dayjs'

// 表单引用
const editFormRef = ref<FormInstance | null>(null)

// 加载状态
const loading = ref(false)

// 编辑表单数据
const editForm = reactive({
  csiId: '',
  csiName: '',
  csiPhone: '',
  csiState: 1
})

// 搜索表单
const searchForm = reactive({
  keyword: ''
})

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 客服电话列表
const customerServiceList = ref<any[]>([])

// 对话框状态
const dialogVisible = ref(false)
const isEditMode = ref(false)

// 表单验证规则
const customerFormRules = reactive<FormRules>({
  csiName: [
    { required: true, message: '请输入客服名称', trigger: 'blur' },
    { max: 50, message: '客服名称不能超过50个字符', trigger: 'blur' }
  ],
  csiPhone: [
    { required: true, message: '请输入电话号码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (!value) {
          callback(new Error('请输入电话号码'))
        } else {
          // 验证手机号或座机号
          const mobileRegex = /^1[3-9]\d{9}$/
          const landlineRegex = /^\d{3,4}-?\d{7,8}$/
          if (!mobileRegex.test(value) && !landlineRegex.test(value)) {
            callback(new Error('请输入有效的手机号或座机号'))
          } else {
            callback()
          }
        }
      },
      trigger: 'blur'
    }
  ],
  csiState: [
    { type: 'number', message: '状态必须是数字', trigger: 'change' }
  ]
})

onMounted(async () => {
  loadCustomerServices()
})

// 加载客服电话列表
const loadCustomerServices = async () => {
  loading.value = true
  try {
    // 调用真实的API接口
    const response = await getCustomerServiceList({
      name: searchForm.keyword,
      pageSize: pagination.pageSize,
      pageNumber: pagination.currentPage
    })
    // console.log('response:', response)
    if (response.success && response.code === '0' && response.data) {
      customerServiceList.value = response.data.data || []
      pagination.total = response.data.count || 0
    } else {
      ElMessage.error('加载客服电话列表失败：' + response.message)
    }
    
  } catch (error: any) {
    ElMessage.error('加载客服电话列表失败：' + error.message)
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  loadCustomerServices()
}

// 新增客服电话
const addCustomerService = () => {
  isEditMode.value = false
  // 重置编辑表单
  Object.assign(editForm, {
    csiId: '',
    csiName: '',
    csiPhone: '',
    csiState: 1
  })
  dialogVisible.value = true
}

// 编辑客服电话
const editCustomerService = (row: any) => {
  isEditMode.value = true
  editForm.csiId = row.csiId
  editForm.csiName = row.csiName
  editForm.csiPhone = row.csiPhone
  editForm.csiState = row.csiState
  dialogVisible.value = true
}

// 保存编辑
const saveEdit = async () => {
  if (editFormRef.value) {
    await editFormRef.value.validate(async (valid) => {
      if (valid) {
        try {
          const params: any = {
            ...editForm
          }

          // 如果是新增操作，删除riId字段
          if (!isEditMode.value) {
            delete params.csiId
          }

          // console.log("editForm:", JSON.stringify(params))
          // 调用真实的API接口
          const response = await saveCustomerService(params)
          // console.log('response:', response)
          if (response.success && response.code === '0') {
            ElMessage.success(isEditMode.value ? '编辑客服电话成功' : '新增客服电话成功')
            dialogVisible.value = false
            
            // 重新加载列表
            loadCustomerServices()
          } else {
            ElMessage.error(isEditMode.value ? '编辑客服电话失败：' + response.message : '新增客服电话失败：' + response.message)
          }
          
        } catch (error: any) {
          ElMessage.error(isEditMode.value ? '编辑客服电话失败：' + error.message : '新增客服电话失败：' + error.message)
        }
      }
    })
  }
}

// 删除客服电话
const deleteCustomerService = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除客服电话「${row.csiName}」吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
    try {
      // 调用真实的API接口
      const response = await deleteCustomer({ csiId: row.csiId })
      
      if (response && response.success && response.code === '0') {
        ElMessage.success('删除客服电话成功')
        
        // 重新加载列表
        loadCustomerServices()
      } else {
        ElMessage.error('删除客服电话失败：' + response.message)
      }
      
    } catch (error: any) {
      ElMessage.error('删除客服电话失败：' + error.message)
    }
  }).catch(() => {
    // 取消删除
  })
}



// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadCustomerServices()
}

const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  loadCustomerServices()
}

// 导入ElMessageBox
import { ElMessageBox } from 'element-plus'
</script>

<style scoped>
.customer-service-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.sub-title {
  margin: 5px 0 0 0;
  color: #666;
  font-size: 14px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.settings-card {
  margin-bottom: 20px;
}

.section-title {
  margin: 0 0 20px 0;
  padding-bottom: 10px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.search-row {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>