<template>
  <div class="mini-settings-container">

    <!-- 配置表单 -->
    <el-card shadow="hover" class="settings-card">
      <el-form ref="settingsFormRef" :model="settingsForm" :rules="settingsFormRules" label-position="top">
        <el-row :gutter="20">
          <!-- 小程序配置 -->
          <el-col :span="24">
            <h3 class="section-title">小程序配置</h3>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="小程序AppID" prop="appid">
              <el-input v-model="settingsForm.appid" placeholder="请输入小程序AppID" clearable />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="小程序私钥" prop="secret">
              <el-input v-model="settingsForm.secret" type="password" placeholder="请输入小程序私钥" show-password clearable />
            </el-form-item>
          </el-col>

          <!-- 支付配置 -->
          <el-col :span="24">
            <h3 class="section-title">支付配置</h3>
          </el-col>
          
          <el-col :span="24">
            <el-form-item label="是否使用单商户">
              <el-switch v-model="settingsForm.useSingleMerchant" active-text="是" inactive-text="否" />
            </el-form-item>
          </el-col>
          
          <!-- 仅在使用单商户时显示以下字段 -->
          <el-col :span="12">
            <el-form-item label="商户号" prop="mchId">
              <el-input v-model="settingsForm.mchId" placeholder="请输入商户号" clearable />
            </el-form-item>
          </el-col>
          
          <el-col :span="12" v-if="settingsForm.useSingleMerchant">
            <el-form-item label="商户API密钥" prop="wxKey">
              <el-input v-model="settingsForm.wxKey" type="password" placeholder="请输入商户API2密钥" show-password clearable />
            </el-form-item>
          </el-col>
          
          <el-col :span="24" v-if="settingsForm.useSingleMerchant">
            <el-form-item label="证书路径" prop="wxSslPath">
              <el-input v-model="settingsForm.wxSslPath" placeholder="请输入证书路径" clearable />
              <div class="form-help">证书路径为服务器上的绝对路径</div>
            </el-form-item>
          </el-col>

          <!-- 保存按钮 -->
          <el-col :span="24" class="form-actions">
            <el-button type="primary" @click="saveSettings">保存配置</el-button>
            <el-button @click="resetForm">重置</el-button>
          </el-col>
        </el-row>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { saveSystemConfig,querySystemConfig } from '../../api/systemConfig'

// 表单引用
const settingsFormRef = ref<FormInstance | null>(null)

// 配置表单数据
const settingsForm = reactive({
  appid: '',
  secret: '',
  useSingleMerchant: false, // 是否使用单商户
  mwiSingle: 1,
  mchId: '',
  wxKey: '',
  wxSslPath: ''
})

// 表单验证规则
const settingsFormRules = reactive<FormRules>({
  appid: [
    { required: true, message: '请输入小程序AppID', trigger: 'blur' }
  ],
  secret: [
    { required: true, message: '请输入小程序私钥', trigger: 'blur' }
  ],
  mchId: [
    {
      required: true,
      message: '请输入商户号',
      trigger: 'blur',
      validator: (_rule, value, callback) => {
        if (settingsForm.useSingleMerchant && !value) {
          callback(new Error('请输入商户号'))
        } else {
          callback()
        }
      }
    },
    { pattern: /^\d+$/, message: '商户号只能是数字', trigger: 'blur', validator: (_rule, value, callback) => {
        if (settingsForm.useSingleMerchant && value && !/^\d+$/.test(value)) {
          callback(new Error('商户号只能是数字'))
        } else {
          callback()
        }
      }}
  ],
  wxKey: [
    {
      required: true,
      message: '请输入商户API2密钥',
      trigger: 'blur',
      validator: (_rule, value, callback) => {
        if (settingsForm.useSingleMerchant && !value) {
          callback(new Error('请输入商户API2密钥'))
        } else {
          callback()
        }
      }
    }
  ],
  wxSslPath: [
    {
      required: true,
      message: '请输入证书路径',
      trigger: 'blur',
      validator: (_rule, value, callback) => {
        if (settingsForm.useSingleMerchant && !value) {
          callback(new Error('请输入证书路径'))
        } else {
          callback()
        }
      }
    }
  ]
})

onMounted(async () => {
  loadData()
})

const loadData = async () => {
  try {
    const response = await querySystemConfig({})
    // console.log('查询系统配置响应:', response)
    if (response.success && response.code === '0' && response.data) {
      // 将API返回的数据合并到settingsForm中
      Object.assign(settingsForm, response.data)
      
      // 转换useSingleMerchant字段，确保它是布尔值
      settingsForm.useSingleMerchant = settingsForm.mwiSingle === 1
    }
  } catch (error: any) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败：' + error.message)
  }
}

// 保存配置
const saveSettings = async () => {
  if (settingsFormRef.value) {
    await settingsFormRef.value.validate(async (valid) => {
      if (valid) {
        try {
          // 准备保存的数据
          const configToSave = { ...settingsForm }
          
          // 如果不使用单商户，清除相关字段
          if (!configToSave.useSingleMerchant) {
            configToSave.wxKey = ''
            configToSave.wxSslPath = ''
          }
          configToSave.mwiSingle = configToSave.useSingleMerchant ? 1 : 0
          
          // 这里应该调用保存配置的API
          // console.log('保存配置:', configToSave)
          
          // 模拟API调用成功
          const response = await saveSystemConfig(configToSave)
          // console.log('保存配置响应:', response)
          if (response.success && response.code === '0') {
            ElMessage.success('配置保存成功')
          } else {
            ElMessage.error('保存配置失败：' + response.message)
          }

        } catch (error: any) {
          // console.error('保存配置失败:', error)
          ElMessage.error('保存配置失败：' + error.message)
        }
      }
    })
  }
}

// 重置表单
const resetForm = () => {
  if (settingsFormRef.value) {
    settingsFormRef.value.resetFields()
  }
}
</script>

<style scoped>
.mini-settings-container {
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

.settings-card {
  margin-bottom: 20px;
}

.section-title {
  margin: 0 0 20px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.form-help {
  color: #999;
  font-size: 12px;
  margin-top: 5px;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
</style>