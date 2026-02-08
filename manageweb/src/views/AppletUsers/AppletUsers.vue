<template>
  <div class="applet-users-container">
    <!-- 筛选条件 -->
    <el-card shadow="hover" class="filter-card">
      <div class="filter-header">
        <h3>小程序用户列表</h3>
      </div>
      <el-form :model="searchForm" inline>
        <el-form-item label="小程序昵称">
          <el-input v-model="searchForm.name" placeholder="请输入小程序昵称" style="width: 200px" />
        </el-form-item>
        <el-form-item label="openId">
          <el-input v-model="searchForm.openId" placeholder="请输入openId" style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 小程序用户列表 -->
    <el-card shadow="hover" class="applet-users-card">
      <div class="table-container">
        <el-table :data="appletUsersList" stripe style="width: 100%">
          <el-table-column label="序号" width="100" >
            <template #default="scope">
              {{ pagination.pageSize * (pagination.currentPage - 1) + scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column prop="auNickName" label="小程序昵称" />
          <el-table-column prop="auOpenId" label="openId" />
          <el-table-column prop="auBookkeeping" label="是否开启信用额度" >
            <template #default="scope">
              <span v-if="scope.row.auBookkeeping === true">是</span>
              <span v-else>否</span>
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
          <el-table-column prop="createTime" label="操作时间" >
            <template #default="scope">
              <span v-if="scope.row.operateTime">
                {{ dayjs(scope.row.operateTime).format('YYYY-MM-DD HH:mm:ss') }}
              </span>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="scope">
              <el-button type="primary" size="small" @click="setCreditLimit(scope.row)">
                信用额度
              </el-button>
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

    <!-- 信用额度设置对话框 -->
    <el-dialog
      v-model="creditLimitDialogVisible"
      title="设置信用额度"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="creditLimitFormRef"
        :model="creditLimitForm"
        :rules="canEditQuota ? editableRules : nonEditableRules"
        label-width="120px"
      >
        <el-form-item label="客户名称" prop="biName">
          <el-input v-model="creditLimitForm.biName" placeholder="请输入客户名称" disabled />
        </el-form-item>
        <el-form-item label="最大使用额度" prop="biQuotaPrice" >
          <el-input-number v-model="creditLimitForm.biQuotaPrice" :min="0" :step="10" placeholder="请输入最大使用额度" @change="updateRemainingPrice"   style="width: 100%" />
        </el-form-item>
        <el-form-item label="已用额度" prop="biUsePrice">
          <el-input v-model="creditLimitForm.biUsePrice" placeholder="已用额度" disabled />
        </el-form-item>
        <el-form-item label="剩余额度" prop="remainingPrice">
          <el-input v-model="creditLimitForm.remainingPrice" placeholder="剩余额度" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewCreditHistory">变更记录</el-button>
          <!-- <el-button type="warning" @click="adjustCreditLimit">调整额度</el-button> -->
          <el-button type="success" @click="recoverCreditLimit">恢复额度</el-button>
          <el-button @click="cancelSetCreditLimit">取消</el-button>
          <el-button type="primary" @click="submitSetCreditLimit">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 调整额度对话框 -->
    <el-dialog
      v-model="adjustLimitDialogVisible"
      title="调整信用额度"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="adjustLimitFormRef"
        :model="adjustLimitForm"
        :rules="adjustLimitRules"
        label-width="120px"
      >
        <el-form-item label="客户名称" prop="biName">
          <el-input v-model="adjustLimitForm.biName" placeholder="客户名称" disabled />
        </el-form-item>
        <el-form-item label="当前额度" prop="currentLimit">
          <el-input v-model="adjustLimitForm.currentLimit" placeholder="当前额度" disabled />
        </el-form-item>
        <el-form-item label="调整金额" prop="adjustAmount">
          <el-input-number v-model="adjustLimitForm.adjustAmount" :min="-adjustLimitForm.currentLimit" :step="10" placeholder="请输入调整金额" @change="updateAdjustAfterLimit" style="width: 100%" />
        </el-form-item>
        <el-form-item label="调整后额度" prop="afterLimit">
          <el-input v-model="adjustLimitForm.afterLimit" placeholder="调整后额度" disabled />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="adjustLimitForm.remark" type="textarea" placeholder="请输入备注" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelAdjustLimit">取消</el-button>
          <el-button type="primary" @click="submitAdjustLimit">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 恢复额度对话框 -->
    <el-dialog
      v-model="recoverLimitDialogVisible"
      title="恢复信用额度"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="recoverLimitFormRef"
        :model="recoverLimitForm"
        :rules="recoverLimitRules"
        label-width="120px"
      >
        <el-form-item label="客户名称" prop="biName">
          <el-input v-model="recoverLimitForm.biName" placeholder="客户名称" disabled />
        </el-form-item>
        <el-form-item label="当前已用额度" prop="currentUseLimit">
          <el-input v-model="recoverLimitForm.currentUseLimit" placeholder="当前已用额度" disabled />
        </el-form-item>
        <el-form-item label="恢复金额" prop="recoverAmount">
          <el-input-number v-model="recoverLimitForm.recoverAmount" :min="0" :step="10" placeholder="请输入恢复金额" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="recoverLimitForm.remark" type="textarea" placeholder="请输入备注" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelRecoverLimit">取消</el-button>
          <el-button type="primary" @click="submitRecoverLimit">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 变更记录对话框 -->
    <el-dialog
      v-model="creditHistoryDialogVisible"
      title="信用额度变更记录"
      width="800px"
      destroy-on-close
    >
      <div class="credit-history-container">
        <el-table :data="creditHistoryList" stripe style="width: 100%">
          <el-table-column prop="changeTime" label="变更时间" width="160">
            <template #default="scope">
              <span v-if="scope.row.bprTime">{{ dayjs(scope.row.bprTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <!-- <el-table-column prop="changeType" label="变更类型" >
            <template #default="scope">
              <el-tag :type="scope.row.changeType === 'adjust' ? 'warning' : scope.row.changeType === 'recover' ? 'success' : 'info'">
                {{ scope.row.changeType === 'adjust' ? '调整额度' : scope.row.changeType === 'recover' ? '恢复额度' : scope.row.changeType === 'consume' ? '消费额度' : '未知' }}
              </el-tag>
            </template>
          </el-table-column> -->
           <el-table-column label="变更前金额" >
            <template #default="scope">
              <span :class="(scope.row.bprPreAmount / 100) > 0 ? 'amount-increase' : 'amount-decrease'">
                {{ (scope.row.bprPreAmount / 100) > 0 ? '+' : '' }}{{ (scope.row.bprPreAmount / 100).toFixed(2) }}元
              </span>
            </template>
          </el-table-column>
          <el-table-column label="变更金额" >
            <template #default="scope">
              <span :class="(scope.row.bprTotalFee / 100) > 0 ? 'amount-increase' : 'amount-decrease'">
                {{ (scope.row.bprTotalFee / 100) > 0 ? '+' : '' }}{{ (scope.row.bprTotalFee / 100).toFixed(2) }}元
              </span>
            </template>
          </el-table-column>
          <el-table-column label="变更后金额" >
            <template #default="scope">
              <span :class="(scope.row.bprAfterAmount / 100) > 0 ? 'amount-increase' : 'amount-decrease'">
                {{ (scope.row.bprAfterAmount / 100) > 0 ? '+' : '' }}{{ (scope.row.bprAfterAmount / 100).toFixed(2) }}元
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="bprTransactionId" label="交易号" width="180" />
          <el-table-column prop="bprRemark" label="备注" />
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="historyPagination.currentPage"
            v-model:page-size="historyPagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="historyPagination.total"
            @size-change="handleHistorySizeChange"
            @current-change="handleHistoryCurrentChange"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, FormInstance, type FormItemRule } from 'element-plus'
import { getAppletUserList, getBookkeepingInfoByOpenId, saveOrUpdateBookkeepingInfo,findBookkeepingInfoByPage } from '../../api/appletUser'
import dayjs from 'dayjs'

// 搜索表单
const searchForm = reactive({
  name: '',
  openId: ''
})

// 小程序用户列表数据
const appletUsersList = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 查询
const handleSearch = () => {
  // 重置当前页为1
  pagination.currentPage = 1
  // 调用获取小程序用户列表函数
  fetchAppletUsers()
}

// 重置表单
const resetForm = () => {
  Object.assign(searchForm, {
    name: '',
    openId: ''
  })
  ElMessage.info('表单已重置')
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  // 调用获取小程序用户列表函数
  fetchAppletUsers()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  fetchAppletUsers()
}

// 获取小程序用户列表
const fetchAppletUsers = async () => {
  try {
    // 构建请求参数
    const params = {
      ...searchForm,
      pageNumber: pagination.currentPage,
      pageSize: pagination.pageSize
    }
    // console.log('获取小程序用户列表参数:', params)
    const response = await getAppletUserList(params)
    // console.log('获取小程序用户列表响应:', response)
    
    // 更新小程序用户列表和分页信息
    if (response.code === '0') {
      appletUsersList.value = Array.isArray(response.data.data) ? response.data.data : []
      pagination.total = typeof response.data.count === 'number' ? response.data.count : 0
    }
  } catch (error) {
    ElMessage.error('获取小程序用户列表失败，请稍后重试')
    console.error('获取小程序用户列表失败:', error)
  }
}

// 页面加载时获取小程序用户列表
onMounted(() => {
  fetchAppletUsers()
})

// 信用额度设置对话框
const creditLimitDialogVisible = ref(false)
const currentCreditUser = ref<any>(null)
// 是否可以编辑额度（如果已开通信用额度则不可编辑）
const canEditQuota = ref(true)

// 信用额度表单数据
const creditLimitForm = reactive({
  openId: '',
  biId: '',
  biName: '',
  biQuotaPrice: 0,
  biUsePrice: 0,
  remainingPrice: 0
})

// 表单实例引用
const creditLimitFormRef = ref<FormInstance>()

// 表单验证规则 - 可编辑时
const editableRules = reactive<Record<string, FormItemRule[]>>({ 
  biName: [
    { required: true, message: '客户名称不能为空', trigger: 'blur' }
  ],
  biQuotaPrice: [
    { required: true, message: '最大使用额度不能为空', trigger: 'blur' },
    { type: 'number', min: 0, message: '最大使用额度必须大于等于0', trigger: 'blur' }
  ]
})

// 表单验证规则 - 不可编辑时
const nonEditableRules = reactive<Record<string, FormItemRule[]>>({ 
  biName: [
    { required: true, message: '客户名称不能为空', trigger: 'blur' }
  ]
})

// 打开信用额度设置对话框
const setCreditLimit = async (row: any) => {
  // 设置当前操作的用户
  currentCreditUser.value = { ...row }
  
  // 判断是否可以编辑额度（已开通信用额度则不可编辑）
  canEditQuota.value = row.auBookkeeping !== true
  
  // 初始化表单数据
  creditLimitForm.openId = row.auOpenId || ''
  creditLimitForm.biName = row.auNickName || ''
  creditLimitForm.biQuotaPrice = 0
  creditLimitForm.biUsePrice = 0
  creditLimitForm.remainingPrice = 0
  
  try {
    // console.log("openId: row.auOpenId", row.auOpenId)
    // 查询当前用户的信用额度信息
    const response = await getBookkeepingInfoByOpenId({ openId: row.auOpenId })
    // console.log("信用额度信息response:",response)
    if (response.code === '0' && response.data) {
      const data = response.data
      creditLimitForm.biId = data.biId || ''
      creditLimitForm.biQuotaPrice = data.biQuotaPrice.toFixed(2) || 0
      creditLimitForm.biUsePrice =  data.biUsePrice.toFixed(2)  || 0
      creditLimitForm.remainingPrice = Number.parseFloat((creditLimitForm.biQuotaPrice - creditLimitForm.biUsePrice).toFixed(2))
    }
  } catch (error) {
    // console.error('查询信用额度失败:', error)
  }
  
  // 打开对话框
  creditLimitDialogVisible.value = true
}

// 取消设置信用额度
const cancelSetCreditLimit = () => {
  creditLimitDialogVisible.value = false
  currentCreditUser.value = null
}

// 提交设置信用额度
const submitSetCreditLimit = async () => {
  if (!creditLimitFormRef.value) return
  
  try {
    // 验证表单
    await creditLimitFormRef.value.validate()
    
    // 准备请求参数
    const params = {
      biId: canEditQuota.value ? creditLimitForm.biId || '' : null,
      type: 2,
      openId: creditLimitForm.openId,
      biName: creditLimitForm.biName,
      biQuotaPrice: creditLimitForm.biQuotaPrice
    }
    // console.log("保存信用额度params",params);
    // 调用API设置信用额度
    const response = await saveOrUpdateBookkeepingInfo(params)
    // console.log('设置信用额度响应:', response)
    
    if (response.code === '0') {
      ElMessage.success('信用额度设置成功')
      creditLimitDialogVisible.value = false
      currentCreditUser.value = null
      fetchAppletUsers()
    } else {
      ElMessage.error(`信用额度设置失败: ${response.message || '未知错误'}`)
    }
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      ElMessage.error('表单验证失败，请检查输入')
    } else {
      ElMessage.error('信用额度设置失败，请稍后重试')
      // console.error('设置信用额度失败:', error)
    }
  }
}

// 监听最大使用额度变化，计算剩余额度
const updateRemainingPrice = () => {
  creditLimitForm.remainingPrice = creditLimitForm.biQuotaPrice - creditLimitForm.biUsePrice
}

// 调整额度对话框
const adjustLimitDialogVisible = ref(false)
const adjustLimitFormRef = ref<FormInstance>()

// 调整额度表单数据
const adjustLimitForm = reactive({
  openId: '',
  biName: '',
  currentLimit: 0,
  adjustAmount: 0,
  afterLimit: 0,
  remark: ''
})

// 调整额度表单验证规则
const adjustLimitRules = reactive<Record<string, FormItemRule[]>>({
  adjustAmount: [
    { required: true, message: '调整金额不能为空', trigger: 'blur' }
  ],
  remark: [
    { max: 200, message: '备注不能超过200个字符', trigger: 'blur' }
  ]
})

// 恢复额度对话框
const recoverLimitDialogVisible = ref(false)
const recoverLimitFormRef = ref<FormInstance>()

// 恢复额度表单数据
const recoverLimitForm = reactive({
  openId: '',
  biId: '',
  biName: '',
  currentUseLimit: 0,
  recoverAmount: 0,
  remark: ''
})

// 恢复额度表单验证规则
const recoverLimitRules = reactive<Record<string, FormItemRule[]>>({
  recoverAmount: [
    { required: true, message: '恢复金额不能为空', trigger: 'blur' },
    { type: 'number', min: 0, message: '恢复金额必须大于等于0', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (Number(value) > Number(recoverLimitForm.currentUseLimit)) {
          callback(new Error(`恢复金额不能超过已用额度 ${recoverLimitForm.currentUseLimit}`))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  remark: [
    { max: 200, message: '备注不能超过200个字符', trigger: 'blur' }
  ]
})

// 变更记录对话框
const creditHistoryDialogVisible = ref(false)
const creditHistoryList = ref<any[]>([])

// 变更记录分页信息
const historyPagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 打开调整额度对话框
// const adjustCreditLimit = () => {
//   adjustLimitForm.openId = creditLimitForm.openId
//   adjustLimitForm.biName = creditLimitForm.biName
//   adjustLimitForm.currentLimit = creditLimitForm.biQuotaPrice
//   adjustLimitForm.adjustAmount = 0
//   adjustLimitForm.afterLimit = creditLimitForm.biQuotaPrice
//   adjustLimitForm.remark = ''
//   adjustLimitDialogVisible.value = true
// }

// 取消调整额度
const cancelAdjustLimit = () => {
  adjustLimitDialogVisible.value = false
}

// 提交调整额度
const submitAdjustLimit = async () => {
  if (!adjustLimitFormRef.value) return
  
  try {
    await adjustLimitFormRef.value.validate()
    
    // 这里应该调用调整额度的API
    // console.log('调整额度参数:', adjustLimitForm)
    
    // 模拟API调用成功
    ElMessage.success('额度调整成功')
    adjustLimitDialogVisible.value = false
    
    // 重新获取信用额度信息
    const response = await getBookkeepingInfoByOpenId({ openId: adjustLimitForm.openId })
    if (response.code === '0' && response.data) {
      const data = response.data
      creditLimitForm.biQuotaPrice = data.biQuotaPrice || 0
      creditLimitForm.biUsePrice = data.biUsePrice || 0
      creditLimitForm.remainingPrice = creditLimitForm.biQuotaPrice - creditLimitForm.biUsePrice
    }
  } catch (error: any) {
    ElMessage.error('额度调整失败，请稍后重试')
    console.error('调整额度失败:', error)
  }
}

// 监听调整金额变化，计算调整后额度
const updateAdjustAfterLimit = () => {
  adjustLimitForm.afterLimit = adjustLimitForm.currentLimit + adjustLimitForm.adjustAmount
}

// 打开恢复额度对话框
const recoverCreditLimit = () => {
  recoverLimitForm.openId = creditLimitForm.openId
  recoverLimitForm.biId = creditLimitForm.biId
  recoverLimitForm.biName = creditLimitForm.biName
  recoverLimitForm.currentUseLimit = creditLimitForm.biUsePrice
  recoverLimitForm.recoverAmount = 0
  recoverLimitForm.remark = ''
  recoverLimitDialogVisible.value = true
}

// 取消恢复额度
const cancelRecoverLimit = () => {
  recoverLimitDialogVisible.value = false
}

// 提交恢复额度
const submitRecoverLimit = async () => {
  if (!recoverLimitFormRef.value) return
  
  try {
    await recoverLimitFormRef.value.validate()
  
    const params = {
      type: 3,
      biId: creditLimitForm.biId,
      openId: recoverLimitForm.openId,
      biName: recoverLimitForm.biName,
      biQuotaPrice: recoverLimitForm.recoverAmount,
    }
    // console.log("保存恢复信用额度params",params);
    // 调用API设置信用额度
    const response1 = await saveOrUpdateBookkeepingInfo(params)
    // console.log('设置恢复信用额度响应:', response1)
    
    if (response1.code === '0') {
      ElMessage.success('额度恢复成功')
    } else {
      ElMessage.error(`额度恢复失败: ${response1.message || '未知错误'}`)
    }
 
    recoverLimitDialogVisible.value = false
    
    // 重新获取信用额度信息
    const response = await getBookkeepingInfoByOpenId({ openId: recoverLimitForm.openId })
    if (response.code === '0' && response.data) {
      const data = response.data
      creditLimitForm.biUsePrice = data.biUsePrice || 0
      creditLimitForm.remainingPrice = creditLimitForm.biQuotaPrice - creditLimitForm.biUsePrice
    }
  } catch (error: any) {
    ElMessage.error('额度恢复失败，请稍后重试')
    // console.error('恢复额度失败:', error)
  }
}

// 查看变更记录
const viewCreditHistory = async () => {
  // 这里应该调用获取变更记录的API
  // console.log('查看变更记录，openId:', creditLimitForm.openId)
  
  try {

    const params ={
      openId: creditLimitForm.openId,
      pageSize: historyPagination.pageSize,
      pageNumber: historyPagination.currentPage
    }
    // console.log('查看变更记录参数:', params)

    // 调用findBookkeepingInfoByPage接口获取变更记录
    const response = await findBookkeepingInfoByPage(params)
    
    // console.log('获取变更记录响应:', response)
    
    if (response.code === '0') {
      creditHistoryList.value = Array.isArray(response.data.data) ? response.data.data : []
      historyPagination.total = typeof response.data.count === 'number' ? response.data.count : 0
    }
  } catch (error) {
    ElMessage.error('获取变更记录失败，请稍后重试')
    // console.error('获取变更记录失败:', error)
  }
  
  creditHistoryDialogVisible.value = true
}

// 变更记录分页大小变化
const handleHistorySizeChange = async (size: number) => {
  historyPagination.pageSize = size
  historyPagination.currentPage = 1
  // 重新调用获取变更记录的API
  await fetchCreditHistory()
}

// 变更记录当前页变化
const handleHistoryCurrentChange = async (current: number) => {
  historyPagination.currentPage = current
  // 重新调用获取变更记录的API
  await fetchCreditHistory()
}

// 获取变更记录
const fetchCreditHistory = async () => {
  try {
    // 调用findBookkeepingInfoByPage接口获取变更记录
    const response = await findBookkeepingInfoByPage({
      openId: creditLimitForm.openId,
      pageSize: historyPagination.pageSize,
      pageNumber: historyPagination.currentPage
    })
    
   // console.log('获取变更记录响应:', response)
    
    if (response.code === '0') {
      creditHistoryList.value = Array.isArray(response.data.data) ? response.data.data : []
      historyPagination.total = typeof response.data.count === 'number' ? response.data.count : 0
    }
  } catch (error) {
    ElMessage.error('获取变更记录失败，请稍后重试')
    console.error('获取变更记录失败:', error)
  }
}
</script>

<style scoped>
.applet-users-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.filter-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.applet-users-card {
  margin-bottom: 20px;
}

.table-container {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
}

.amount-increase {
  color: #67c23a;
  font-weight: bold;
}

.amount-decrease {
  color: #f56c6c;
  font-weight: bold;
}

.credit-history-container {
  max-height: 500px;
  overflow: auto;
}

.credit-history-container .pagination-container {
  margin-top: 20px;
}
</style>