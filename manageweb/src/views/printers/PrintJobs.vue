<template>
  <div class="print-jobs-container">
    <!-- 筛选条件 -->
    <el-card shadow="hover" class="filter-card">
      <div class="filter-header">
        <h3>打印任务管理</h3>
      </div>
      <el-form :model="searchParams" inline>
        <el-form-item label="订单信息">
          <el-input v-model="searchParams.outTradeNo" placeholder="请输入订单信息" style="width: 200px" clearable />
        </el-form-item>
        <el-form-item label="打印状态">
          <el-select v-model="searchParams.taskStatus" placeholder="请选择打印状态" style="width: 150px" clearable>
            <el-option label="全部" value="" />
            <el-option label="等待打印" value="wait" />
            <el-option label="打印成功" value="success" />
            <el-option label="打印失败" value="fail" />
          </el-select>
        </el-form-item>
        <el-form-item label="打印机SN">
          <el-input v-model="searchParams.printerSn" placeholder="请输入打印机SN" style="width: 200px" clearable />
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchParams.dateRange"
            type="daterange"
            format="YYYY-MM-DD HH:mm:ss"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 打印任务列表 -->
    <el-card shadow="hover" class="print-jobs-card">
      <div class="table-container">
        <el-table
          v-loading="loading"
          :data="printJobs"
          style="width: 100%"
          stripe
        >
          <el-table-column label="序号" width="100" >
            <template #default="scope">
              {{ pagination.pageSize * (pagination.currentPage - 1) + scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column prop="fptId" label="任务ID" />
          <el-table-column prop="orOutTradeNo" label="订单信息" />
          <el-table-column prop="fptPrinterSn" label="打印机SN" />
          <el-table-column prop="fptContent" label="打印内容">
            <template #default="scope">
              <div class="print-content-preview">
                {{ scope.row.fptContent.substring(0, 50) }}{{ scope.row.fptContent.length > 50 ? '...' : '' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="fptPrintStatus" label="状态" >
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.fptPrintStatus)">
                {{ getStatusText(scope.row.fptPrintStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" >
            <template #default="scope">
              {{ dayjs(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') }}
            </template>
          </el-table-column>
          <el-table-column prop="fptPrinterTime" label="打印时间" >
            <template #default="scope">
              {{ dayjs(scope.row.fptPrinterTime).format('YYYY-MM-DD HH:mm:ss') }}
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right">
            <template #default="scope">
              <el-button
                v-if="scope.row.fptPrintStatus === 'success' || scope.row.fptPrintStatus === 'fail'"
                type="primary"
                size="small"
                @click="reprint(scope.row)"
              >
                重新打印
              </el-button>
              <el-button 
                size="small"
                @click="viewDetail(scope.row)"
              >
                详情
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
      
    <!-- 打印任务详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="打印任务详情"
      width="600px"
      center
    >
      <div class="print-job-detail" v-if="selectedPrintJob">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="任务ID" label-width="120px">{{ selectedPrintJob.fptId }}</el-descriptions-item>
          <el-descriptions-item label="订单信息">{{ selectedPrintJob.orOutTradeNo }}</el-descriptions-item>
          <el-descriptions-item label="打印机SN">{{ selectedPrintJob.fptPrinterSn }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ getStatusText(selectedPrintJob.fptPrintStatus) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ dayjs(selectedPrintJob.createTime).format('YYYY-MM-DD HH:mm:ss') }}</el-descriptions-item>
          <el-descriptions-item label="打印时间" v-if="selectedPrintJob.fptPrintTime">{{ dayjs(selectedPrintJob.fptPrinterTime).format('YYYY-MM-DD HH:mm:ss') }}</el-descriptions-item>
          <el-descriptions-item label="打印内容">{{ selectedPrintJob.fptContent }}</el-descriptions-item>
          <el-descriptions-item label="错误信息" v-if="selectedPrintJob.errorMessage">{{ selectedPrintJob.errorMessage }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="reprint(selectedPrintJob)" v-if="selectedPrintJob">重新打印</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { printerTaskByPage,rePrintTask } from '../../api/printers'
import dayjs from 'dayjs'


// 打印任务列表数据
const printJobs = ref<any[]>([])
const today = dayjs()

// 筛选和分页参数
const searchParams = ref({
  outTradeNo: '',
  taskStatus: '',
  printerSn: '',
  dateRange: [today.format('YYYY-MM-DD 00:00:00'), today.format('YYYY-MM-DD HH:mm:ss')],
  startTime: '',
  endTime: '',
  pageNumber: 1,
  pageSize: 10
})

const loading = ref(false)

// 分页参数
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 监听分页参数变化
searchParams.value.pageNumber = pagination.currentPage
searchParams.value.pageSize = pagination.pageSize

// 详情对话框
const detailDialogVisible = ref(false)
const selectedPrintJob = ref<any | null>(null)

// 调用API获取打印任务列表
const fetchPrintJobs = async () => {
  try {
    loading.value = true
    // 处理日期范围参数
    
    //const yesterday = today.subtract(1, 'day')
    
    // 格式化日期为北京时间
    const defaultStartTime = today.format('YYYY-MM-DD 00:00:00') //yesterday.format('YYYY-MM-DD 00:00:00')
    const defaultEndTime = today.format('YYYY-MM-DD HH:mm:ss')
    
    if (searchParams.value.dateRange.length === 2) {
      searchParams.value.startTime = dayjs(searchParams.value.dateRange[0]).format('YYYY-MM-DD HH:mm:ss') || defaultStartTime
      searchParams.value.endTime = dayjs(searchParams.value.dateRange[1]).format('YYYY-MM-DD HH:mm:ss') || defaultEndTime
    } else {
      // 当dateRange为空或长度不足时，使用默认值
      searchParams.value.startTime = defaultStartTime
      searchParams.value.endTime = defaultEndTime
    }
    
    // 更新分页参数到searchParams
    searchParams.value.pageNumber = pagination.currentPage
    searchParams.value.pageSize = pagination.pageSize
    
    // console.log('查询打印任务参数:', JSON.stringify(searchParams.value))
    const response = await printerTaskByPage(searchParams.value)
    // console.log('查询打印任务响应:', response)
    if (response && response.success && response.code === '0') {
      const data = response.data
      printJobs.value = data.data
      pagination.total = data.count
    } else {
      ElMessage.error('获取打印任务列表失败: ' + (response?.message || '未知错误'))
      printJobs.value = []
      pagination.total = 0
    }
  } catch (error: any) {
    console.error('获取打印任务列表出错:', error)
    ElMessage.error('获取打印任务列表出错: ' + (error.message || '网络错误'))
    printJobs.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 查询
const handleSearch = () => {
  pagination.currentPage = 1 // 重置到第一页
  fetchPrintJobs()
}

// 重置表单
const resetForm = () => {
  searchParams.value.outTradeNo = ''
  searchParams.value.taskStatus = ''
  searchParams.value.printerSn = ''
  searchParams.value.dateRange = [today.format('YYYY-MM-DD 00:00:00'), today.format('YYYY-MM-DD HH:mm:ss')]
  pagination.currentPage = 1 // 重置到第一页
  fetchPrintJobs() // 重置后重新查询
  ElMessage.info('表单已重置')
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  fetchPrintJobs()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  fetchPrintJobs()
}

 
  // 初始化数据
fetchPrintJobs()
 

// 根据状态获取标签类型
const getStatusType = (status: string) => {
  switch (status) {
    case 'wait':
      return 'info'
    case 'success':
      return 'success'
    case 'fail':
      return 'danger'
    default:
      return 'primary'
  }
}

// 根据状态获取中文文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'wait':
      return '等待打印'
    case 'success':
      return '打印成功'
    case 'fail':
      return '打印失败'
    default:
      return status
  }
}

// 重新打印
const reprint = async (job: any) => {
  try {
    await ElMessageBox.confirm(`确定要重新打印任务 ${job.fptId} 吗？`, '确认重新打印', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'primary'
    });
    
    // 这里可以添加重新打印的逻辑
    const params = {
      fptId: job.fptId
    };
    // console.log("重新打印参数:", params);
    const response = await rePrintTask(params)
    // console.log("重新打印响应:", response);
    
    if (response && response.success && response.code === '0') {
      ElMessage.success('重新打印任务已完成')
      fetchPrintJobs()
    } else {
      ElMessage.error('重新打印任务失败: ' + (response?.message || '未知错误'))
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败: ' + (error.message || '网络错误'))
    }
  }
}

// 查看详情
const viewDetail = (job: any) => {
  selectedPrintJob.value = job
  detailDialogVisible.value = true
}


</script>

<style scoped>
.print-jobs-container {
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

.print-jobs-card {
  display: flex;
  flex-direction: column;
}

.table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.print-content-preview {
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>