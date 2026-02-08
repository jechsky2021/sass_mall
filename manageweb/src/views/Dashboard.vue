<template>
  <div class="dashboard">
  
    <!-- 日期选择区域 -->
    <div class="date-range">
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        format="YYYY-MM-DD HH:mm:ss"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        @change="handleDateRangeChange"
        language="zh-CN"
        :picker-options="{
          shortcuts: [
            { text: '今天', onClick: (picker: any) => { const end = new Date(); const start = new Date(); picker.$emit('pick', [start, end]); } },
            { text: '昨天', onClick: (picker: any) => { const end = new Date(); const start = new Date(); start.setTime(start.getTime() - 3600 * 1000 * 24); picker.$emit('pick', [start, end]); } },
            { text: '最近7天', onClick: (picker: any) => { const end = new Date(); const start = new Date(); start.setTime(start.getTime() - 3600 * 1000 * 24 * 7); picker.$emit('pick', [start, end]); } },
            { text: '最近30天', onClick: (picker: any) => { const end = new Date(); const start = new Date(); start.setTime(start.getTime() - 3600 * 1000 * 24 * 30); picker.$emit('pick', [start, end]); } }
          ]
        }"
      />
      <div class="quick-dates">
        <el-button size="small" :class="{ active: activeQuickDate === 'today' }" @click="setQuickDate('today')">今日</el-button>
        <el-button size="small" :class="{ active: activeQuickDate === 'yesterday' }" @click="setQuickDate('yesterday')">昨日</el-button>
        <el-button size="small" :class="{ active: activeQuickDate === '7days' }" @click="setQuickDate('7days')">近7天</el-button>
        <el-button size="small" :class="{ active: activeQuickDate === '30days' }" @click="setQuickDate('30days')">近30天</el-button>
      </div>
    </div>

    <!-- 统计卡片区域 -->
    <div class="stats-cards">
<div class="stats-card">
        <h3>总销售额</h3>
        <div class="stats-value">¥{{ formatCurrency(stats.countwxMoney + stats.countBookkingMoney) }}</div>
        <div class="payment-breakdown">
          <div class="payment-item">
            <span class="payment-label">微信支付:</span>
            <span class="payment-value">¥{{ formatCurrency(stats.countwxMoney) }}</span>
          </div>
          <div class="payment-item">
            <span class="payment-label">额度支付:</span>
            <span class="payment-value">¥{{ formatCurrency(stats.countBookkingMoney) }}</span>
          </div>
        </div>
      </div>
      <div class="stats-card">
        <h3>总订单数</h3>
        <div class="stats-value">{{ stats.wxOrderCount + stats.bookkingOrderCount }}</div>
        <div class="payment-breakdown">
          <div class="payment-item">
            <span class="payment-label">微信支付:</span>
            <span class="payment-value">{{ stats.wxOrderCount }}</span>
          </div>
          <div class="payment-item">
            <span class="payment-label">额度支付:</span>
            <span class="payment-value">{{ stats.bookkingOrderCount }}</span>
          </div>
        </div>
      </div>

      <div class="stats-card">
        <h3>今日销售额</h3>
        <div class="stats-value">¥{{ formatCurrency(stats.todayCountWxMoney + stats.todayCountBookkingMoney) }}</div>
        <div class="payment-breakdown">
          <div class="payment-item">
            <span class="payment-label">微信支付:</span>
            <span class="payment-value">¥{{ formatCurrency(stats.todayCountWxMoney) }}</span>
          </div>
          <div class="payment-item">
            <span class="payment-label">额度支付:</span>
            <span class="payment-value">¥{{ formatCurrency(stats.todayCountBookkingMoney) }}</span>
          </div>
        </div>
      </div>
      <div class="stats-card">
        <h3>今日订单数</h3>
        <div class="stats-value">{{ stats.todayWxOrderCount + stats.todayBookkingOrderCount }}</div>
        <div class="payment-breakdown">
          <div class="payment-item">
            <span class="payment-label">微信支付:</span>
            <span class="payment-value">{{ stats.todayWxOrderCount }}</span>
          </div>
          <div class="payment-item">
            <span class="payment-label">额度支付:</span>
            <span class="payment-value">{{ stats.todayBookkingOrderCount }}</span>
          </div>
        </div>
      </div>
      
    </div>


    <!-- 用户消费统计 -->
    <div class="user-consumption-section">
      <div class="section-header">
        <h3>用户消费统计</h3>
      </div>
      <el-card shadow="hover" class="user-consumption-card">
        <el-table :data="userConsumptionStats" stripe style="width: 100%">
          <el-table-column type="index" label="序号" width="80" />
          <el-table-column prop="nickName" label="用户名称" />
          <el-table-column prop="countMoney" label="消费总额" align="right">
            <template #default="scope">¥{{ formatCurrency(scope.row.countMoney) }}</template>
          </el-table-column>
          <el-table-column prop="orderCount" label="订单数量" align="center" />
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getDashboard,getUserDashboard } from '../api/dashboard'
import dayjs from 'dayjs'


const today = dayjs()

// 日期范围选择
const dateRange = ref<string[]>([today.format('YYYY-MM-DD 00:00:00'), today.format('YYYY-MM-DD HH:mm:ss')])
const activeQuickDate = ref<string>('today')

// 统计数据
const stats = ref({
  totalSales: 0,
  countwxMoney: 0,//微信支付总销售额
  countBookkingMoney: 0,//额度支付总销售额
  todayTotalSales: 0,
  todayCountWxMoney: 0,//今日微信支付销售额
  todayCountBookkingMoney: 0,//今日额度支付销售额
  totalOrders: 0,
  wxOrderCount: 0,//微信支付总订单数
  bookkingOrderCount: 0,//额度支付总订单数
  todayTotalOrders: 0,
  todayWxOrderCount: 0,//今日微信支付总订单数
  todayBookkingOrderCount: 0//今日额度支付总订单数
})


// 用户消费统计数据
const userConsumptionStats = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 获取统计数据
const fetchDashboard = async () => {
  try {
    const params = {
      startTime: dayjs(dateRange.value[0]).format('YYYY-MM-DD HH:mm:ss'),
      endTime: dayjs(dateRange.value[1]).format('YYYY-MM-DD HH:mm:ss')
    }
    // console.log('请求参数:', params)
    const response = await getDashboard(params)
    // console.log('统计数据响应:', response)
    if (response.success && response.code === '0') {
      if (response.data.countList.length > 0) {
        const countData = response.data.countList[0]
        if (countData.payType === 1) {
          stats.value.countwxMoney = countData.countMoney
          stats.value.wxOrderCount = countData.countOrder
        }
        if (countData.payType === 2) {
          stats.value.countBookkingMoney = countData.countMoney
          stats.value.bookkingOrderCount = countData.countOrder
        }
      }
      else{
        stats.value.countwxMoney = 0
        stats.value.wxOrderCount = 0
        stats.value.countBookkingMoney = 0
        stats.value.bookkingOrderCount = 0
      }
      if (response.data.todayList.length > 0) {
        const todayData = response.data.todayList[0]
        if (todayData.payType === 1) {
          stats.value.todayCountWxMoney = todayData.countMoney
          stats.value.todayWxOrderCount = todayData.countOrder
        }
        if (todayData.payType === 2) {
          stats.value.todayCountWxMoney = todayData.countMoney
          stats.value.todayBookkingOrderCount = todayData.countOrder
        }
      }
      else {
        stats.value.todayCountWxMoney = 0
        stats.value.todayWxOrderCount = 0
        stats.value.todayCountBookkingMoney = 0
        stats.value.todayBookkingOrderCount = 0
      }
      
    } else {
      ElMessage.error('获取统计数据失败：' + response.message)
    }
  } catch (error: any) {
    // console.error('获取统计数据失败:', error)
    ElMessage.error('获取统计数据失败：' + error.message)
  }
}

// 获取用户消费统计数据
const fetchUserDashboard = async () => {
  try {
    const params = {
      startTime: dayjs(dateRange.value[0]).format('YYYY-MM-DD HH:mm:ss'),
      endTime: dayjs(dateRange.value[1]).format('YYYY-MM-DD HH:mm:ss'),
      pageSize: pagination.pageSize,
      pageNumber: pagination.currentPage
    }
    // console.log('请求参数:', params)
    const response = await getUserDashboard(params)
    // console.log('统计数据响应:', response)
    if (response.success && response.code === '0') {
      userConsumptionStats.value = response.data.data
      // 设置分页总数
      pagination.total = response.data.count || 0
    } else {
      ElMessage.error('获取统计数据失败：' + response.message)
    }
  } catch (error: any) {
    // console.error('获取统计数据失败:', error)
    ElMessage.error('获取统计数据失败：' + error.message)
  }
}


// 格式化货币
const formatCurrency = (value: number | string): string => {
  return parseFloat(String(value)).toFixed(2)
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  fetchUserDashboard()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  fetchUserDashboard()
}

onMounted(() => {
  fetchDashboard()
  fetchUserDashboard()
})

// 处理日期范围变化
const handleDateRangeChange = (value: string[]) => {
  dateRange.value = value
  activeQuickDate.value = ''
  // 这里可以添加加载数据的逻辑

  dateRange.value = [
    dayjs(value[0]).format('YYYY-MM-DD HH:mm:ss'),
    dayjs(value[1]).format('YYYY-MM-DD HH:mm:ss')
  ]

  // 日期变化后直接查询数据
  fetchDashboard()
  fetchUserDashboard()
}

// 设置快速日期选择
const setQuickDate = (type: string) => {
  activeQuickDate.value = type
  const today = new Date()
  const startDate = new Date()
  
  switch (type) {
    case 'today':
      startDate.setHours(0, 0, 0, 0)
      break
    case 'yesterday':
      startDate.setDate(today.getDate() - 1)
      startDate.setHours(0, 0, 0, 0)
      today.setDate(today.getDate() - 1)
      today.setHours(23, 59, 59, 999)
      break
    case '7days':
      startDate.setDate(today.getDate() - 6)
      startDate.setHours(0, 0, 0, 0)
      break
    case '30days':
      startDate.setDate(today.getDate() - 29)
      startDate.setHours(0, 0, 0, 0)
      break
  }
  
  dateRange.value = [
    dayjs(startDate).format('YYYY-MM-DD HH:mm:ss'),
    dayjs(today).format('YYYY-MM-DD HH:mm:ss')
  ]
  
  // 这里可以添加加载数据的逻辑
  fetchDashboard()
  fetchUserDashboard()
}

// 初始化日期为今天
setQuickDate('today')
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.breadcrumb {
  margin-bottom: 20px;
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
}

.date-range {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.quick-dates .el-button {
  margin-left: 10px;
}

.quick-dates .el-button.active {
  background-color: #409EFF;
  color: #fff;
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stats-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stats-card h3 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #666;
  font-weight: normal;
}

.stats-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

/* 支付方式明细 */
.payment-breakdown {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 10px;
}

.payment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.payment-label {
  color: #666;
}

.payment-value {
  font-weight: 500;
  color: #333;
}

.stats-desc {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #999;
}

.trend {
  margin-right: 5px;
}

.trend.up {
  color: #67C23A;
}

.trend.down {
  color: #F56C6C;
}

/* 图表区域 */
.charts-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
}

.chart-card {
  height: 300px;
}

.chart-container {
  height: calc(100% - 50px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-chart {
  width: 100%;
}

/* 最近订单 */
.recent-orders {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
}



/* 用户消费统计 */
.user-consumption-section {
  margin-top: 30px;
  margin-bottom: 20px;
}

.user-consumption-card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 分页样式 */
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .date-range {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}

@media (max-width: 576px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>
