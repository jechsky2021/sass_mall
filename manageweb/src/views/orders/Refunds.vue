<template>
  <div class="refunds-container">
    <!-- 筛选条件 -->
    <el-card shadow="hover" class="filter-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="退款单号">
          <el-input v-model="searchForm.refundNo" placeholder="请输入退款单号" style="width: 200px" />
        </el-form-item>
        <el-form-item label="订单号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" style="width: 200px" />
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input v-model="searchForm.customerName" placeholder="请输入客户名称" style="width: 200px" />
        </el-form-item>
        <el-form-item label="退款状态">
          <el-select v-model="searchForm.status" placeholder="请选择退款状态" style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="待审核" />
            <el-option label="已通过" value="已通过" />
            <el-option label="已拒绝" value="已拒绝" />
            <el-option label="已完成" value="已完成" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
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

    <!-- 退款列表 -->
    <el-card shadow="hover" class="refunds-card">
      <div class="table-container">
        <el-table :data="refundsList" stripe style="width: 100%">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="refundNo" label="退款单号" width="180" />
          <el-table-column prop="orderNo" label="订单号" width="180" />
          <el-table-column prop="customerName" label="客户名称" width="120" />
          <el-table-column prop="customerPhone" label="客户电话" width="130" />
          <el-table-column prop="amount" label="退款金额" width="120" align="right">
            <template #default="scope">¥{{ scope.row.amount }}</template>
          </el-table-column>
          <el-table-column prop="reason" label="退款原因" width="200" />
          <el-table-column prop="status" label="退款状态" width="120">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="applyTime" label="申请时间" width="180" />
          <el-table-column prop="handleTime" label="处理时间" width="180" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button type="primary" size="small" @click="viewRefund(scope.row)">查看</el-button>
              <el-button v-if="scope.row.status === '待审核'" type="success" size="small" @click="approveRefund(scope.row)">通过</el-button>
              <el-button v-if="scope.row.status === '待审核'" type="danger" size="small" @click="rejectRefund(scope.row)">拒绝</el-button>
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
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'


// 搜索表单
const searchForm = reactive({
  refundNo: '',
  orderNo: '',
  customerName: '',
  status: '',
  dateRange: []
})

// 退款列表数据
const refundsList = ref([
  {
    id: 1,
    refundNo: 'RF202512310001',
    orderNo: '202512310001',
    customerName: '张三',
    customerPhone: '13800138000',
    amount: 199.00,
    reason: '商品质量问题',
    status: '待审核',
    applyTime: '2025-12-31 10:00:00',
    handleTime: ''
  },
  {
    id: 2,
    refundNo: 'RF202512310002',
    orderNo: '202512300002',
    customerName: '李四',
    customerPhone: '13900139000',
    amount: 299.00,
    reason: '拍错商品',
    status: '已通过',
    applyTime: '2025-12-31 09:30:00',
    handleTime: '2025-12-31 10:15:00'
  },
  {
    id: 3,
    refundNo: 'RF202512310003',
    orderNo: '202512290003',
    customerName: '王五',
    customerPhone: '13700137000',
    amount: 99.00,
    reason: '不想要了',
    status: '已拒绝',
    applyTime: '2025-12-31 08:45:00',
    handleTime: '2025-12-31 09:00:00'
  },
  {
    id: 4,
    refundNo: 'RF202512310004',
    orderNo: '202512280004',
    customerName: '赵六',
    customerPhone: '13600136000',
    amount: 499.00,
    reason: '商品与描述不符',
    status: '已完成',
    applyTime: '2025-12-30 16:20:00',
    handleTime: '2025-12-31 09:45:00'
  }
])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 100
})

// 获取状态类型
const getStatusType = (status: string): "primary" | "success" | "warning" | "info" | "danger" | undefined => {
  const statusMap: Record<string, "primary" | "success" | "warning" | "info" | "danger"> = {
    '待审核': 'warning',
    '已通过': 'success',
    '已拒绝': 'danger',
    '已完成': 'info'
  }
  return statusMap[status]
}

// 查询
const handleSearch = () => {
  ElMessage.success('查询成功')
  // 这里可以添加实际的查询逻辑
}

// 重置
const resetForm = () => {
  Object.assign(searchForm, {
    refundNo: '',
    orderNo: '',
    customerName: '',
    status: '',
    dateRange: []
  })
}

// 查看退款
const viewRefund = (row: any) => {
  ElMessage.info(`查看退款: ${row.refundNo}`)
  // 这里可以添加查看退款的逻辑
}

// 审核通过
const approveRefund = (row: any) => {
  ElMessage.success(`审核通过退款: ${row.refundNo}`)
  // 这里可以添加审核通过的逻辑
}

// 审核拒绝
const rejectRefund = (row: any) => {
  ElMessage.success(`审核拒绝退款: ${row.refundNo}`)
  // 这里可以添加审核拒绝的逻辑
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  // 这里可以添加实际的分页逻辑
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  // 这里可以添加实际的分页逻辑
}
</script>

<style scoped>
.refunds-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.refunds-card {
  margin-bottom: 20px;
}

.table-container {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
}
</style>