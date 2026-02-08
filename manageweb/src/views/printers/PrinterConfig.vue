<template>
  <div class="printer-config-container">
    <!-- 编辑打印机弹框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? '编辑打印机' : '添加打印机'"
      width="70%"
      append-to-body
    >
      <el-form ref="formRef" :model="printerForm" label-width="140px" class="printer-config-form">
        <!-- 打印机基本信息 -->
        <el-divider />
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="打印机SN">
              <el-input v-model="printerForm.fpcPrinterSn" placeholder="请输入打印机SN" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="打印机KEY">
              <el-input v-model="printerForm.fpcPrinterKey" placeholder="请输入打印机KEY" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="打印机名称">
              <el-input v-model="printerForm.fpcPrinterName" placeholder="请输入打印机名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="打印机类型">
              <el-select v-model="printerForm.fpcPrinterType" placeholder="请选择打印机类型">
                <el-option label="小票打印机" value="1" />
                <el-option label="标签打印机" value="2" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="打印机状态">
              <el-select v-model="printerForm.fpcPrinterStatus" placeholder="请选择打印机状态">
                <el-option label="正常" value="1" />
                <el-option label="故障" value="2" />
                <el-option label="离线" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否启用">
              <el-switch v-model="printerForm.fpcPrinterIsState" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 打印参数设置 -->
        <el-divider />
        <el-row>
          <el-col :span="24">
            <el-form-item label="打印机模板">
              <el-input
                v-model="printerForm.fpcPrinterTemplate"
                type="textarea"
                :rows="10"
                placeholder="请输入自定义小票模板：
<CB>XXXXXX</CB>
<CB>联系电话：XXXXXX</CB>
<BOLD>订单号: {outTradeNo}</BOLD>
<BOLD>时间: {payTime}</BOLD>
<BOLD>商品: {goodsList}</BOLD>
<BOLD>合计: {amount}</BOLD>
<BOLD>备注: {remark}</BOLD>
<BOLD>收货人姓名: {addresseeName}</BOLD>
<BOLD>地址: {addresseeAddress}</BOLD>
<BOLD>联系电话: {addresseePhone}</BOLD>
..."
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item>
              <div class="variable-helper">
                <h5>可用变量</h5>
                <div class="variable-content">
                  <div class="variable-section">
                    <h6>订单信息</h6>
                    <p><code>{outTradeNo}</code> - 订单号</p>
                    <p><code>{wechatCode}</code> - wechatCode</p>
                    <p><code>{payTime}</code> - 订单支付时间</p>
                    <p><code>{amount}</code> - 订单金额</p>
                    <p><code>{remark}</code> - 订单备注</p>
                  </div>
                  <div class="variable-section">
                    <h6>收货信息</h6>
                    <p><code>{addresseeName}</code> - 收货人名称</p>
                    <p><code>{addresseePhone}</code> - 收货人电话</p>
                    <p><code>{addresseeAddress}</code> - 收货人地址</p>
                  </div>
                  <div class="variable-section">
                    <h6>商品信息</h6>
                    <p><code>{goodsList}</code> - 商品列表</p>
                  </div>
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">取 消</el-button>
          <el-button type="primary" @click="savePrinterConfig">保 存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 打印机列表 -->
    <el-card shadow="hover" class="printer-list-card">
      <div class="card-header">
        <h3>打印机列表</h3>
        <el-button type="primary" @click="addPrinter">添加打印机</el-button>
      </div>
      <el-table :data="printersList" stripe style="width: 100%">
        <el-table-column label="序号" width="100" >
          <template #default="scope">
            {{ pagination.pageSize * (pagination.currentPage - 1) + scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column prop="fpcPrinterSn" label="打印机SN" />
        <el-table-column prop="fpcPrinterName" label="打印机名称" />
        <!-- <el-table-column prop="fpcPrinterType" label="打印机类型">
          <template #default="scope">
            {{ scope.row.fpcPrinterType === 1 ? '小票打印机' : scope.row.fpcPrinterType === 2 ? '标签打印机' : '未知类型' }}
          </template>
        </el-table-column> -->
        <el-table-column prop="fpcPrinterStatus" label="打印机状态">
          <template #default="scope">
            {{ scope.row.fpcPrinterStatus === "1" ? '正常' : scope.row.fpcPrinterStatus === "2" ? '故障' : scope.row.fpcPrinterStatus === "3" ? '离线' : '未知状态' }}
          </template>
        </el-table-column>
        <el-table-column prop="fpcPrinterIsState" label="是否启用">
          <template #default="scope">
            <el-tag :type="scope.row.fpcPrinterIsState ? 'success' : 'danger'">
              {{ scope.row.fpcPrinterIsState ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <!-- <el-button type="primary" size="small" @click="editPrinter(scope.row)">编辑</el-button> -->
            <el-button type="danger" size="small" @click="deletePrinterConfig(scope.row)">删除</el-button>
            <el-button type="success" size="small" @click="testPrinter(scope.row)">测试打印</el-button>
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
          @size-change="(size) => { pagination.pageSize = size; fetchPrinters(); }"
          @current-change="(current) => { pagination.currentPage = current; fetchPrinters(); }"
        />
      </div>
    </el-card>


  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance } from 'element-plus'
import { saveOrUpdatePrinter,getPrinterList, deletePrinter ,pagePrinterTest} from '../../api/printers'

// 打印机配置表单数据
const printerForm = reactive({
  // 打印机基本信息
  fpcPrinterSn: '',
  fpcPrinterKey: '',
  fpcPrinterName: '飞鹅打印机',
  fpcPrinterType: '1',
  fpcPrinterTemplate: '',
  fpcPrinterStatus: '1',
  fpcPrinterIsState: true
})

// 打印机列表
const printersList = ref<any[]>([])
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 表单引用
const formRef = ref<FormInstance | null>(null)

// 编辑模式
const isEditMode = ref(false)
const currentPrinterId = ref('')

// 弹框显示控制
const dialogVisible = ref(false)

// 保存打印机配置
const savePrinterConfig = async () => {
  try {
    // 表单验证
    if (formRef.value) {
      await formRef.value.validate()
    }
    
    // 验证必填字段
    if (!printerForm.fpcPrinterSn || !printerForm.fpcPrinterKey || !printerForm.fpcPrinterName) {
      ElMessage.error('请填写打印机的必填字段（SN、KEY、名称）')
      return
    }
    
    // 准备提交数据
    const submitData: any = { ...printerForm }
    // 如果是编辑模式，确保包含ID
    if (isEditMode.value && currentPrinterId.value) {
      submitData.id = currentPrinterId.value
    }
    
    // console.log("printerForm:", submitData)
    // 调用保存打印机配置的API
    const response = await saveOrUpdatePrinter(submitData)
    // console.log("response:", response)
    
    if (response.success && response.code === '0') {
      ElMessage.success('打印机配置保存成功')
      // 关闭弹框
      dialogVisible.value = false
      // 刷新打印机列表
      fetchPrinters()
      // 重置表单
      resetConfig()
    } else {
      ElMessage.error('打印机配置保存失败：' + response.message)
    }
  } catch (error: any) {
    // console.error('保存打印机配置失败:', error)
    ElMessage.error('打印机配置保存失败：' + error.message)
  }
}

// 测试打印机
const testPrinter = async (printer?: any) => {
  try {
    // 确定要测试的打印机ID
    let fpcId: string | undefined
    if (printer) {
      // 如果传入了打印机对象，使用对象中的ID
      fpcId = printer.fpcId
    } else if ((isEditMode.value && currentPrinterId.value) || dialogVisible.value) {
      // 如果在编辑模式或弹框打开时，使用当前编辑的打印机ID
      fpcId = currentPrinterId.value
    } else {
      // 否则提示用户选择打印机或填写基本信息
      ElMessage.error('请先选择要测试的打印机或填写打印机基本信息')
      return
    }
    
    if (!fpcId) {
      ElMessage.error('打印机ID不存在，无法测试')
      return
    }
    
    ElMessage.info('正在发送测试打印任务...')
    
    // 调用测试打印机API
    const response = await pagePrinterTest({ fpcId })
    
    if (response.success && response.code === '0') {
      ElMessage.success('测试打印任务发送成功')
    } else {
      ElMessage.error('测试打印任务发送失败：' + response.message)
    }
  } catch (error: any) {
    console.error('测试打印失败:', error)
    ElMessage.error('测试打印失败：' + error.message)
  }
}

// 获取打印机列表
const fetchPrinters = async () => {
  try {
    const params = {
      pageNumber: pagination.currentPage,
      pageSize: pagination.pageSize
    }
    // console.log('getPrinterListparams:', params)
    const response = await getPrinterList(params)
    // console.log('getPrinterListresponse:', response)
    if (response.success && response.code === '0') {
      printersList.value = response.data.data || []
      pagination.total = response.data.count || 0
    } else {
      ElMessage.error('获取打印机列表失败：' + response.message)
    }
  } catch (error: any) {
    console.error('获取打印机列表失败:', error)
    ElMessage.error('获取打印机列表失败：' + error.message)
  }
}

// // 编辑打印机
// const editPrinter = (printer: any) => {
//   isEditMode.value = true
//   currentPrinterId.value = printer.id || printer.fpcId || ''
//   // 填充表单数据
//   Object.assign(printerForm, printer)
//   // 打开弹框
//   dialogVisible.value = true
// }

// 添加打印机
const addPrinter = () => {
  isEditMode.value = false
  currentPrinterId.value = ''
  // 重置表单数据
  resetConfig()
  // 打开弹框
  dialogVisible.value = true
}

// 关闭弹框
const closeDialog = () => {
  // 关闭弹框
  dialogVisible.value = false
  // 重置表单
  resetConfig()
  // 重置编辑模式
  isEditMode.value = false
  currentPrinterId.value = ''
}

// 删除打印机
const deletePrinterConfig = async (printer: any) => {
  try {
    await ElMessageBox.confirm('确定要删除此打印机配置吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const params = { fpcId : printer.fpcId }
    // console.log('deletePrinterparams:', params)
    const response = await deletePrinter(params)
    // console.log('deletePrinterresponse:', response)
    if (response.success && response.code === '0') {
      ElMessage.success('打印机删除成功')
      fetchPrinters() // 刷新列表
    } else {
      ElMessage.error('打印机删除失败：' + response.message)
    }
  } catch (error: any) {
    if (error === 'cancel') {
      // 用户取消删除
      return
    }
    console.error('删除打印机失败:', error)
    ElMessage.error('打印机删除失败：' + error.message)
  }
}

// 重置配置
const resetConfig = () => {
  isEditMode.value = false
  currentPrinterId.value = ''
  // 重置表单数据
  Object.assign(printerForm, {
    fpcPrinterSn: '',
    fpcPrinterKey: '',
    fpcPrinterName: '飞鹅打印机',
    fpcPrinterType: '1',
    fpcPrinterTemplate: '',
    fpcPrinterStatus: '1',
    fpcPrinterIsState: true
  })
  
  //ElMessage.info('配置已重置')
}

// 组件挂载时加载打印机列表
onMounted(() => {
  fetchPrinters()
})
</script>

<style scoped>
.printer-config-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.printer-config-card {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.printer-config-form {
  margin-top: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 20px 0 10px 0;
  color: #333;
}

.form-actions {
  margin-top: 30px;
  display: flex;
  gap: 10px;
}

/* 变量备注样式 */
.variable-helper {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 12px;
  margin-top: 0;
  box-sizing: border-box;
  width: 100%;
}

.variable-helper h5 {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-weight: 600;
  color: #495057;
}

.variable-content {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  width: 100%;
}

.variable-section {
  flex: 1;
  min-width: 180px;
}

.variable-section h6 {
  margin: 0 0 8px 0;
  font-size: 13px;
  font-weight: 600;
  color: #6c757d;
}

.variable-section p {
  margin: 4px 0;
  font-size: 12px;
  color: #868e96;
  line-height: 1.4;
}

.variable-section code {
  color: #e67e22;
  font-family: 'Courier New', Courier, monospace;
  font-size: 11px;
  font-weight: 600;
  margin-right: 4px;
}
</style>