<template>
  <div class="orders-container">
    <!-- 筛选条件 -->
    <el-card shadow="hover" class="filter-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="订单号">
          <el-input v-model="searchForm.outTradeNo" placeholder="请输入订单号" style="width: 200px" />
        </el-form-item>
        <el-form-item label="收货人名字">
          <el-input v-model="searchForm.name" placeholder="请输入收货人名字" style="width: 200px" />
        </el-form-item>
        <el-form-item label="支付状态">
          <el-select v-model="searchForm.payState" placeholder="请选择支付状态" style="width: 150px">
            <el-option label="全部" value="-1" />
            <el-option label="支付中" value="1" />
            <el-option label="支付成功" value="2" />
            <el-option label="已退款" value="3" />
            <el-option label="订单关闭" value="5" />
            <el-option label="订单完成" value="6" />
          </el-select>
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.state" placeholder="请选择订单状态" style="width: 150px">
            <el-option label="全部" value="-1" />
            <el-option label="未发货" value="0" />
            <el-option label="待收货" value="1" />
            <el-option label="收货成功" value="2" />
            <el-option label="已退货" value="3" />
            <el-option label="订单关闭" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchForm.dateRange"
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

    <!-- 订单列表 -->
    
      <div class="orders-list">
        <div class="order-item" v-for="order in ordersList" :key="order.id">
          <!-- 订单头部 -->
          <div class="order-header">
            <div class="order-info">
              <span class="order-id">订单号: {{ order.orOutTradeNo }}</span>

              <el-tag :type="getPayTypeType(order.orPayType)">
                {{ order.orPayType === 1 ? '微信支付' : 
                   order.orPayType === 2 ? '信用支付' : '未知支付方式' }}
              </el-tag>

               <el-tag :type="getPayStatusType(order.orPayState)">
                {{ order.orPayState === 0 ? '未支付' : 
                   order.orPayState === 1 ? '支付中' : 
                   order.orPayState === 2 ? '支付成功' : 
                   order.orPayState === 3 ? '已退款' : 
                   order.orPayState === 4 ? '支付失败' : 
                   order.orPayState === 5 ? '订单关闭' :
                   order.orPayState === 6 ? '订单完成' : '未知状态' }}
              </el-tag>

              <el-tag :type="getStatusType(order.orState)">
                {{ order.orState === 0 ? '未发货' : 
                   order.orState === 1 ? '已收货' : 
                   order.orState === 2 ? '收货成功' : 
                   order.orState === 3 ? '已退货' : 
                   order.orState === 4 ? '订单关闭' : '未知状态' }}
              </el-tag>
             
            </div>
            <div class="order-meta">
              <span class="create-time">创建时间: {{dayjs(order.createTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
              <span class="pay-time" v-if="order.payTime">支付时间: {{ dayjs(order.payTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
          </div>
          
          <!-- 订单产品 -->
          <div class="order-products">
            <div 
              class="product-item" 
              v-for="item in order.appletOrderDetailsVOList || []" 
              :key="item.goodsId"
            >
              <img 
                :src="item.goodsImage || 'https://dummyimage.com/40x40/9E9E9E/ffffff&text=图片'" 
                :alt="item.goodsName"
                class="product-image"
              />
              <div class="product-info">
                <div class="product-name">{{ item.goodsName }}</div>
              </div>
              <div class="product-price">¥{{ parseFloat(item.goodsDetailPrice||item.goodsPrice || '0').toFixed(2) }}</div>
              <div class="product-quantity">x{{ item.goodsNumber || 1 }}</div>
              <div class="product-total">¥{{ (parseFloat(item.goodsDetailPrice||item.goodsPrice || '0') * (item.goodsNumber || 1)).toFixed(2) }}</div>
            </div>
          </div>
          
          <!-- 订单底部 -->
          <div class="order-footer">
            <div class="order-summary">
              <span class="total-label">共 {{ getTotalQuantity(order|| []) || 0 }} 件商品</span>
              <span class="total-amount">合计: ¥{{ parseFloat(order.orAmount || '0').toFixed(2) }}</span>
            </div>
            
            <div class="order-actions">
              <el-button type="primary" size="small" @click="viewOrder(order)">查看</el-button>
              <!-- 发货按钮，仅对支付成功未发货的订单显示 -->
              <el-button 
                v-if="order.orPayState === 2 && order.orState === 0" 
                type="success" 
                size="small" 
                @click="showShipDialog(order)"
              >
                发货
              </el-button>
            </div>
          </div>
        </div>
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
    
    <!-- 发货对话框 -->
    <el-dialog
      v-model="shipDialogVisible"
      title="订单发货"
      width="50%"
      @close="handleShipDialogClose"
    >
      <el-form
        ref="shipFormRef"
        :model="shipForm"
        :rules="shipFormRules"
        label-position="top"
      >
        <el-form-item label="订单号" prop="outTradeNo">
          <el-input v-model="shipForm.outTradeNo" readonly placeholder="订单号" />
        </el-form-item>
        
        <el-form-item label="发货方式" prop="shipType">
          <el-select v-model="shipForm.shipType" placeholder="请选择发货方式" style="width: 100%">
            <el-option label="物流快递" value="1" />
            <el-option label="同城配送" value="2" />
            <!-- <el-option label="虚拟发货" value="3" />
            <el-option label="用户自提" value="4" /> -->
          </el-select>
        </el-form-item>
        
        <!-- 物流快递时显示快递公司和单号 -->
        <el-form-item
          v-if="shipForm.shipType === '1'"
          label="快递公司"
          prop="expressCompany"
        >
          <el-select v-model="shipForm.expressCompany" placeholder="请选择快递公司" filterable style="width: 100%">
            <el-option
              v-for="company in expressCompanyList"
              :key="company.delivery_id"
              :label="company.delivery_name"
              :value="company.delivery_name"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item
          v-if="shipForm.shipType === '1'"
          label="快递单号"
          prop="expressNo"
        >
          <el-input v-model="shipForm.expressNo" placeholder="请输入快递单号" />
        </el-form-item>
        
        <el-form-item label="发货备注" prop="remark">
          <el-input
            v-model="shipForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入发货备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="shipDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleShipSubmit">确认发货</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="orderDetailDialogVisible"
      title="订单详情"
      width="70%"
      @close="handleOrderDetailDialogClose"
    >
      <div class="order-detail-container" v-if="currentOrderDetail">
        <!-- 订单基本信息 -->
        <div class="order-detail-section">
          <h4 class="section-title">订单基本信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">订单号:</span>
              <span class="info-value">{{ currentOrderDetail.orOutTradeNo }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">交易单号:</span>
              <span class="info-value">{{ currentOrderDetail.orTransactionId || '无' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">订单状态:</span>
              <span class="info-value">
                {{ currentOrderDetail.orState === 0 ? '未发货' : 
                   currentOrderDetail.orState === 1 ? '已收货' : 
                   currentOrderDetail.orState === 2 ? '收货成功' : 
                   currentOrderDetail.orState === 3 ? '已退货' : 
                   currentOrderDetail.orState === 4 ? '订单关闭' : '未知状态' }}
              </span>
            </div>
            <div class="info-item">
              <span class="info-label">支付方式:</span>
              <span class="info-value">
                {{ currentOrderDetail.orPayType === 1 ? '微信支付' : 
                   currentOrderDetail.orPayType === 2 ? '信用支付' : '未知支付方式' }}
              </span>
            </div>
            <div class="info-item">
              <span class="info-label">支付状态:</span>
              <span class="info-value">
                {{  
                   currentOrderDetail.orPayState === 1 ? '支付中' : 
                   currentOrderDetail.orPayState === 2 ? '支付成功' : 
                   currentOrderDetail.orPayState === 3 ? '已退款' : 
                   currentOrderDetail.orPayState === 4 ? '支付失败' : 
                   currentOrderDetail.orPayState === 5 ? '订单关闭' :
                   currentOrderDetail.orPayState === 6 ? '订单完成' : '未知状态' }}
              </span>
            </div>
            <div class="info-item">
              <span class="info-label">创建时间:</span>
              <span class="info-value">{{ dayjs(currentOrderDetail.createTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">支付时间:</span>
              <span class="info-value">{{ currentOrderDetail.payTime ? dayjs(currentOrderDetail.payTime).format('YYYY-MM-DD HH:mm:ss') : '未支付' }}</span>
            </div>
            <div class="info-item" v-if="currentOrderDetail.orPayState === 3">
              <span class="info-label">退款时间:</span>
              <span class="info-value">{{ currentOrderDetail.orRefundTime ? dayjs(currentOrderDetail.orRefundTime).format('YYYY-MM-DD HH:mm:ss') : '未退款' }}</span>
            </div>
          </div>
        </div>
        
        <!-- 收货信息 -->
        <div class="order-detail-section">
          <h4 class="section-title">收货信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">收货人:</span>
              <span class="info-value">{{ currentOrderDetail.orAddresseeName || '无' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">联系电话:</span>
              <span class="info-value">{{ currentOrderDetail.orAddresseePhone || '无' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">收货地址:</span>
              <span class="info-value">{{ currentOrderDetail.orAddresseeAddress || '无' }}</span>
            </div>
          </div>
        </div>
        
        <!-- 商品信息 -->
        <div class="order-detail-section">
          <h4 class="section-title">商品信息</h4>
          <div class="order-products">
            <div 
              class="product-item" 
              v-for="item in currentOrderDetail.appletOrderDetailsVOList || []" 
              :key="item.goodsId"
            >
              <img 
                :src="item.goodsImage || 'https://dummyimage.com/60x60/9E9E9E/ffffff&text=图片'" 
                :alt="item.goodsName"
                class="product-image"
              />
              <div class="product-info">
                <div class="product-name">{{ item.goodsName }}</div>
                <div class="product-spec" v-if="item.goodsSpec">规格: {{ item.goodsSpec }}</div>
              </div>
              <div class="product-price">¥{{ parseFloat(item.goodsDetailPrice||item.goodsPrice || '0').toFixed(2) }}</div>
              <div class="product-quantity">x{{ item.goodsNumber || 1 }}</div>
              <div class="product-total">¥{{ (parseFloat(item.goodsDetailPrice||item.goodsPrice || '0') * (item.goodsNumber || 1)).toFixed(2) }}</div>
            </div>
          </div>
        </div>
        
        <!-- 费用信息 -->
        <div class="order-detail-section">
          <h4 class="section-title">费用信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">商品总价:</span>
              <span class="info-value">¥{{ parseFloat(currentOrderDetail.orAmount || '0').toFixed(2) }}</span>
            </div>
            <!-- <div class="info-item">
              <span class="info-label">运费:</span>
              <span class="info-value">¥{{ parseFloat(currentOrderDetail.orFreight || '0').toFixed(2) }}</span>
            </div> -->
            <div class="info-item">
              <span class="info-label">实付金额:</span>
              <span class="info-value total-amount">¥{{ parseFloat((parseFloat(currentOrderDetail.orAmount || '0') + parseFloat(currentOrderDetail.orFreight || '0')).toFixed(2)) }}</span>
            </div>
          </div>
        </div>
        
        <!-- 备注信息 -->
        <div class="order-detail-section" v-if="currentOrderDetail.remark">
          <h4 class="section-title">备注信息</h4>
          <div class="remark-content">{{ currentOrderDetail.remark }}</div>
        </div>
 
      </div>
      <div v-else class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import { getOrderList,getDeliveryList,sendOutGoods } from '../../api/orders'
import { pictureServerBaseUrl } from '../../utils/axios'
import dayjs from 'dayjs'
 


const today = dayjs()

// 搜索表单
const searchForm = reactive({
  outTradeNo: '',
  name: '',
  state: '-1',
  payState: '-1',
  dateRange: [today.format('YYYY-MM-DD 00:00:00'), today.format('YYYY-MM-DD HH:mm:ss')]
})

// 订单列表数据
const ordersList = ref<any[]>([])

// 发货对话框
const shipDialogVisible = ref(false)
const shipFormRef = ref<FormInstance | null>(null)
const currentOrder = ref<any>(null)

// 订单详情对话框
const orderDetailDialogVisible = ref(false)
const currentOrderDetail = ref<any>(null)

// 快递公司列表
const expressCompanyList = ref<any[]>([])

// 发货表单数据
const shipForm = reactive({
  outTradeNo: '',
  shipType: '1', // 默认物流快递
  expressCompany: '',
  expressNo: '',
  remark: ''
})

// 发货表单验证规则
const shipFormRules = reactive<FormRules>({
  shipType: [
    { required: true, message: '请选择发货方式', trigger: 'change' }
  ],
  expressCompany: [
    { 
      validator: (_, value, callback) => {
        if (shipForm.shipType === '1' && !value) {
          callback(new Error('请输入快递公司'))
        } else {
          callback()
        }
      },
      trigger: 'blur' 
    }
  ],
  expressNo: [
    { 
      validator: (_, value, callback) => {
        if (shipForm.shipType === '1' && !value) {
          callback(new Error('请输入快递单号'))
        } else {
          callback()
        }
      },
      trigger: 'blur' 
    }
  ],
  remark: [
    { required: false, message: '请输入发货备注', trigger: 'blur' },
    { max: 200, message: '发货备注不能超过200个字符', trigger: 'blur' }
  ]
})

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 100
})

// 获取状态标签类型
const getStatusType = (status: number | string): "primary" | "success" | "warning" | "info" | "danger" | undefined => {
  const statusMap: Record<string, "primary" | "success" | "warning" | "info" | "danger"> = {
    '0': 'info',     // 未发货
    '1': 'primary',  // 已收货
    '2': 'success',  // 收货成功
    '3': 'warning',  // 已退货
    '4': 'danger'    // 订单关闭
  }
  return statusMap[status.toString()]
}

// 获取支付方式标签类型
const getPayTypeType = (type: number | string): "primary" | "success" | "warning" | "info" | "danger" | undefined => {
  const typeMap: Record<string, "primary" | "success" | "warning" | "info" | "danger"> = {
    '1': 'primary',  // 微信支付
    '2': 'warning'   // 信用支付
  }
  return typeMap[type.toString()]
}

// 获取支付状态标签类型
const getPayStatusType = (status: number | string): "primary" | "success" | "warning" | "info" | "danger" | undefined => {
  const statusMap: Record<string, "primary" | "success" | "warning" | "info" | "danger"> = {
    '0': 'info',     // 未支付
    '1': 'warning',  // 支付中
    '2': 'success',  // 支付成功
    '3': 'danger',   // 已退款
    '4': 'danger',   // 支付失败
    '5': 'info' ,    // 订单关闭
    '6': 'success'   // 订单完成
  }
  return statusMap[status.toString()]
}

// 获取订单总商品数量
const getTotalQuantity = (order: any): number => {
  if (!order || !Array.isArray(order.appletOrderDetailsVOList)) return 0
  const totalQuantity = order.appletOrderDetailsVOList.reduce((total: number, item: any) => total + ( Number(item.goodsNumber ) || 1), 0)
  // console.log('订单总商品数量:', totalQuantity)
  return totalQuantity
}

// 获取订单列表
const fetchOrders = async () => {
  try {
    // 准备请求参数
    const params: any = {
      pageNumber: pagination.currentPage,
      pageSize: pagination.pageSize,
      name: searchForm.name,
      outTradeNo: searchForm.outTradeNo,
      state: searchForm.state,
      payState: searchForm.payState
    }
    
    // 格式化日期为北京时间
    const defaultStartTime = today.format('YYYY-MM-DD 00:00:00')
    const defaultEndTime = today.format('YYYY-MM-DD 23:59:59')
    
    if (searchForm.dateRange.length === 2) {
      params.startTime = dayjs(searchForm.dateRange[0]).format('YYYY-MM-DD HH:mm:ss') || defaultStartTime
      params.endTime = dayjs(searchForm.dateRange[1]).format('YYYY-MM-DD HH:mm:ss') || defaultEndTime
    } else {
      // 当dateRange为空或长度不足时，使用默认值
      params.startTime = defaultStartTime
      params.endTime = defaultEndTime
    }
    //console.log('查询订单参数:', params)

    // // 添加日期范围参数（如果有）
    // if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    //   params.startTime = dayjs(searchForm.dateRange[0]).format('YYYY-MM-DD HH:mm:ss')
    //   params.endTime = dayjs(searchForm.dateRange[1]).format('YYYY-MM-DD HH:mm:ss')
    // }
    // console.log('查询订单参数:', params)
    const response = await getOrderList(params)
    // console.log("查询订单响应:", response);
    if (response.success && response.code === '0') {
      ordersList.value = response.data.data || []
      pagination.total = response.data.count || 0

      ordersList.value.map((order: any) => {
        order.appletOrderDetailsVOList.forEach((item: any) => {
          item.goodsImage = pictureServerBaseUrl + item.goodsImage
        })
      })

      ElMessage.success('查询成功')
    } else {
      ElMessage.error('查询失败：' + response.message)
    }
  } catch (error: any) {
    console.error('查询订单失败:', error)
    ElMessage.error('查询订单失败：' + error.message)
  }
}

// 查询
const handleSearch = () => {
  pagination.currentPage = 1 // 重置到第一页
  fetchOrders()
}

// 重置表单
const resetForm = () => {
  Object.assign(searchForm, {
    outTradeNo: '',
    name: '',
    state: '-1',
    payState: '-1',
    dateRange: []
  })
  pagination.currentPage = 1 // 重置到第一页
  fetchOrders() // 重置后重新查询
  ElMessage.info('表单已重置')
}

// 查看订单
const viewOrder = (row: any) => {
  currentOrderDetail.value = row
  orderDetailDialogVisible.value = true
}

// 关闭订单详情对话框
const handleOrderDetailDialogClose = () => {
  currentOrderDetail.value = null
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1 // 重置到第一页
  fetchOrders() // 重新查询
  ElMessage.info(`每页显示 ${size} 条数据`)
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  fetchOrders() // 重新查询
  ElMessage.info(`当前显示第 ${current} 页`)
}

// 显示发货对话框
const showShipDialog = async (order: any) => {
  currentOrder.value = order
  // console.log("order:", JSON.stringify(order) )
  // 检查是否为赊账订单
  if (order.orPayType === 2) {
    // 赊账订单直接弹框确认发货
    ElMessageBox.confirm('确定要发货吗？', '确认发货', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'primary'
    }).then(async () => {
      try {
        const params = {
          outTradeNo: order.orOutTradeNo
        }
        const response = await sendOutGoods(params)
        if (response.success && response.code === '0') {
          ElMessage.success('订单发货成功')
          fetchOrders() // 刷新订单列表
        } else {
          ElMessage.error('订单发货失败：' + response.message)
        }
      } catch (error: any) {
        console.error('订单发货失败:', error)
        ElMessage.error('订单发货失败：' + error.message)
      }
    }).catch(() => {
      // 取消操作
    })
  } else {
    // 正常订单打开发货对话框
    // console.log('currentOrder.value:',JSON.stringify(currentOrder.value))
    // 填充订单号到发货表单
    shipForm.outTradeNo = order.orOutTradeNo || ''
    // 重置其他表单字段
    shipForm.shipType = '1'
    // 保留默认选中的快递公司
    shipForm.expressNo = ''
    shipForm.remark = ''
    // 获取快递公司列表
    await fetchDeliveryList()
    // 打开对话框
    shipDialogVisible.value = true
  }
}

// 关闭发货对话框
const handleShipDialogClose = () => {
  if (shipFormRef.value) {
    shipFormRef.value.resetFields()
  }
  currentOrder.value = null
}

// 提交发货
const handleShipSubmit = async () => {
  if (shipFormRef.value) {
    await shipFormRef.value.validate(async (valid) => {
      if (valid) {
        try {
          // 准备发货请求参数
          const params = {
            outTradeNo: shipForm.outTradeNo,
            logisticsType: Number(shipForm.shipType),
            expressCompany: shipForm.expressCompany,
            trackingNo: shipForm.expressNo,
            remark: shipForm.remark,
            transactionId: currentOrder.value.orTransactionId || '',
            itemDesc: currentOrder.value.appletOrderDetailsVOList.map((item: any) => 
            `${item.goodsId} ${item.goodsName} x${parseFloat(item.goodsPrice || '0').toFixed(2)} x${item.goodsNumber || 1} `
            ).join(',').substring(0, 200),
            receiverContact: currentOrder.value.orAddresseePhone || '',
            openid: currentOrder.value.openId || ''
          }
          
          // console.log('发货请求参数:', params)
          const response = await sendOutGoods(params)
          // console.log("发货响应:", response)
          if(response.success && response.code === '0'){
            ElMessage.success('订单发货成功')
            shipDialogVisible.value = false
            fetchOrders() // 刷新订单列表
          } else {
            ElMessage.error('订单发货失败：' + response.message)
          }
        } catch (error: any) {
          console.error('订单发货失败:', error)
          ElMessage.error('订单发货失败：' + error.message)
        }
      }
    })
  }
}

// 获取快递公司列表
const fetchDeliveryList = async () => {
  try {
    const response = await getDeliveryList({})
    // console.log("deliverylistresponse:",response)
    if (response.success && response.code === '0') {
      expressCompanyList.value = response.data.data || []
      // 将默认选中的快递公司写入发货表单
      shipForm.expressCompany = expressCompanyList.value[0]?.delivery_name || ''
      // console.log('快递公司列表:', expressCompanyList.value)
    } else {
      ElMessage.error('获取快递公司列表失败：' + response.message)
    }
  } catch (error: any) {
    // console.error('获取快递公司列表失败:', error)
    ElMessage.error('获取快递公司列表失败：' + error.message)
  }
}

// 组件挂载时初始化查询
onMounted(() => {
  fetchOrders()
  
})
</script>

<style scoped>
.orders-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.orders-card {
  display: flex;
  flex-direction: column;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 16px;
  background-color: #fff;
  transition: box-shadow 0.3s ease;
}

.order-item:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.order-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-id {
  font-weight: bold;
  font-size: 16px;
  color: #303133;
}

.order-meta {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #606266;
}

.order-products {
  margin-bottom: 16px;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px dashed #f0f0f0;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 40px;
  height: 40px;
  object-fit: cover;
  margin-right: 12px;
  border-radius: 4px;
}

.product-info {
  flex: 1;
  min-width: 0;
}

.product-name {
  font-size: 14px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  width: 80px;
  text-align: right;
  font-size: 14px;
  color: #303133;
}

.product-quantity {
  width: 60px;
  text-align: center;
  font-size: 14px;
  color: #606266;
}

.product-total {
  width: 100px;
  text-align: right;
  font-size: 14px;
  font-weight: bold;
  color: #f56c6c;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.order-summary {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
}

.total-label {
  color: #606266;
}

.total-amount {
  font-weight: bold;
  font-size: 16px;
  color: #f56c6c;
}

.order-actions {
  display: flex;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 20px;
}

/* 订单详情样式 */
.order-detail-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-detail-section {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 16px;
  background-color: #fafafa;
}

.section-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.info-label {
  font-weight: 500;
  color: #606266;
  min-width: 80px;
}

.info-value {
  color: #303133;
  word-break: break-word;
  flex: 1;
}

.total-amount {
  font-weight: bold;
  color: #f56c6c;
  font-size: 16px;
}

.order-detail-section .order-products {
  margin: 0;
}

.order-detail-section .product-item {
  padding: 12px 0;
  border-bottom: 1px dashed #ebeef5;
}

.order-detail-section .product-item:last-child {
  border-bottom: none;
}

.order-detail-section .product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  margin-right: 16px;
}

.order-detail-section .product-info {
  flex: 1;
  min-width: 0;
}

.order-detail-section .product-name {
  font-size: 14px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4px;
}

.order-detail-section .product-spec {
  font-size: 12px;
  color: #909399;
}

.order-detail-section .product-price {
  width: 100px;
  text-align: right;
  font-size: 14px;
  color: #303133;
}

.order-detail-section .product-quantity {
  width: 60px;
  text-align: center;
  font-size: 14px;
  color: #606266;
}

.order-detail-section .product-total {
  width: 120px;
  text-align: right;
  font-size: 14px;
  font-weight: bold;
  color: #f56c6c;
}

.remark-content {
  padding: 12px;
  background-color: #f0f9ff;
  border: 1px solid #e1f5fe;
  border-radius: 4px;
  color: #1976d2;
  font-size: 14px;
  line-height: 1.5;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  gap: 12px;
  color: #909399;
}

.loading-state .is-loading {
  font-size: 32px;
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .order-detail-section .product-item {
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .order-detail-section .product-image {
    margin-right: 0;
  }
  
  .order-detail-section .product-info {
    flex: 1 1 calc(100% - 76px);
  }
  
  .order-detail-section .product-price,
  .order-detail-section .product-quantity,
  .order-detail-section .product-total {
    width: auto;
    text-align: left;
    flex: 1;
  }
}
</style>
