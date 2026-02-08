<template>
  <div class="settings-container">
    <el-card shadow="hover" class="settings-card">
      <template #header>
        <div class="card-header">
          <h3>基础设置</h3>
        </div>
      </template>
      
      <el-form :model="settingsForm" label-width="120px" class="settings-form">
        <!-- 网站设置 -->
        <h4 class="section-title">网站设置</h4>
        <el-divider />
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="网站名称">
              <el-input v-model="settingsForm.siteName" placeholder="请输入网站名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="网站域名">
              <el-input v-model="settingsForm.siteDomain" placeholder="请输入网站域名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="网站描述">
              <el-input v-model="settingsForm.siteDescription" type="textarea" :rows="3" placeholder="请输入网站描述" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 联系方式 -->
        <h4 class="section-title">联系方式</h4>
        <el-divider />
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="settingsForm.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系邮箱">
              <el-input v-model="settingsForm.contactEmail" placeholder="请输入联系邮箱" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="联系地址">
              <el-input v-model="settingsForm.contactAddress" placeholder="请输入联系地址" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 其他设置 -->
        <h4 class="section-title">其他设置</h4>
        <el-divider />
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否开启评论">
              <el-switch v-model="settingsForm.enableComment" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否开启验证码">
              <el-switch v-model="settingsForm.enableCaptcha" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="默认每页显示">
              <el-select v-model="settingsForm.defaultPageSize" placeholder="请选择">
                <el-option label="10条" value="10" />
                <el-option label="20条" value="20" />
                <el-option label="50条" value="50" />
                <el-option label="100条" value="100" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 按钮区域 -->
        <div class="form-actions">
          <el-button type="primary" @click="saveSettings">保存设置</el-button>
          <el-button @click="resetSettings">重置</el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'

// 设置表单数据
const settingsForm = reactive({
  // 网站设置
  siteName: '美业小程序',
  siteDomain: 'https://example.com',
  siteDescription: '专业的美业服务平台',
  // 联系方式
  contactPhone: '13800138000',
  contactEmail: 'contact@example.com',
  contactAddress: '北京市朝阳区',
  // 其他设置
  enableComment: true,
  enableCaptcha: true,
  defaultPageSize: '20'
})

// 保存设置
const saveSettings = () => {
  // 这里可以添加保存设置的逻辑
  ElMessage.success('设置保存成功')
}

// 重置设置
const resetSettings = () => {
  // 这里可以添加重置设置的逻辑
  ElMessage.info('设置已重置')
}
</script>

<style scoped>
.settings-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.settings-card {
  width: 100%;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.settings-form {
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
</style>
