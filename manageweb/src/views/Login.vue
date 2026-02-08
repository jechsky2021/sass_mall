<template>
  <div class="login-container">
    <div class="login-form-wrapper">
      <div class="login-header">
        <h1 class="login-title">美业小程序后台管理</h1>
        <p class="login-subtitle">欢迎回来，请登录</p>
      </div>
      <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef" label-width="0">
        <el-form-item prop="loginCode">
          <el-input
            v-model="loginForm.loginCode"
            placeholder="用户名"
            prefix-icon="User"
            size="large"
          ></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            show-password
            size="large"
            @keyup.enter="handleLogin"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="handleLogin"
            :loading="loading"
            size="large"
            class="login-btn"
            round
          >
            登录
          </el-button>
        </el-form-item>
        <!-- <div class="register-link">
          <span>还没有账户？</span>
          <el-button link @click="goToRegister">立即注册</el-button>
        </div> -->
      </el-form>
    </div>
    
    <!-- 滑块验证对话框 -->
    <el-dialog
      v-model="slideVerifyVisible"
      title="滑块验证"
      width="400px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <div class="slide-verification-container">
        <div class="slide-hint">请拖动滑块完成验证</div>
        <div class="slide-container">
          <div class="slide-background" :style="{ backgroundImage: `url(${backgroundImage})` }"></div>
          <div 
            class="slide-block"
            :style="{ left: `${currentPosition}px`, top: `${targetY-76}px` }"
          >
            <img :src="slideImage" alt="滑块" class="slide-image" />
          </div>
        </div>
        <div 
          class="slide-bar"
          @mousedown="handleDragStart"
          @mousemove="handleDragMove"
          @mouseup="handleMouseUp"
          @mouseleave="handleMouseUp"
        >
          <div class="slide-bar-track"></div>
          <div 
            class="slide-bar-thumb"
            :style="{ left: `${currentPosition / 350 * 100}%` }"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 6L16 12L8 18" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { aesEncrypt } from '../utils/crypto'
import { slideCaptcha,moniLogin } from '../api/user'
import { getMenuList } from '../api/menu'
import { extractPermissions, getFirstAccessiblePath } from '../utils/permission'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref<FormInstance>()
const loading = ref(false)

const loginForm = reactive({
  loginCode: '',
  password: ''
})

// 滑块验证相关状态
const slideVerifyVisible = ref(false)
const captchaId = ref('')
const backgroundImage = ref('')
const slideImage = ref('')
const expireTime = ref('')
const targetY = ref(0)
const slideDistance = ref(0)
const isDragging = ref(false)
const currentPosition = ref(0)
const verificationPassed = ref(false)

const loginRules = reactive<FormRules>({
  loginCode: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
})

 
onMounted(async () => {
})


const handleLogin = async () => {
  if (!loginFormRef.value) return
  try {
    await loginFormRef.value.validate()
    
    // 检查是否已经通过滑块验证
    if (!verificationPassed.value) {
      // 显示滑块验证框并获取验证码
      await getSlideCaptcha()
      return
    }
    
    loading.value = true
    
    // 对loginCode和密码进行加密，但不修改原始表单字段
    const encryptedLoginCode = aesEncrypt(loginForm.loginCode)
    const encryptedPassword = aesEncrypt(loginForm.password)

    const params = {
      loginCode: encryptedLoginCode,
      password: encryptedPassword,
      captchaId: captchaId.value,
      targetX: slideDistance.value
    }
    // 调用登录API
    // console.log("登录参数:", params)
    const response = await moniLogin(params)
    console.log("登录响应:", response)
    
    if (response.code === "0") {
      userStore.setToken(response.data.token || '')
      userStore.setUserInfo({
        userid: response.data.userid || '',
        username: response.data.username || '',
        userCode: response.data.userCode || loginForm.loginCode,
        wechatCode: response.data.wechatCode || ''
      })
      
      // 获取菜单列表并提取权限路由
      try {
        const menuList = await getMenuList()
       // console.log('获取到的菜单列表:', menuList)
        
        // 从菜单中提取所有有效的路由路径作为权限
        const permissions = extractPermissions(menuList)
       // console.log('提取的权限列表:', permissions)
        
        // 设置权限到store
        userStore.setPermissions(permissions)
        
        // 找到第一个可访问的路由路径
        const firstAccessiblePath = getFirstAccessiblePath(permissions)
      // console.log('第一个可访问路径:', firstAccessiblePath)
        
        loading.value = false
        router.push(firstAccessiblePath)
      } catch (error) {
        console.error('获取菜单权限失败:', error)
        loading.value = false
        ElMessage.error('获取权限失败，请重试')
      }
    }
    else {
      ElMessage.error(`登录失败: ${response.message || '未知错误'}`)
      loading.value = false
    }

     // 清理滑块验证数据
      verificationPassed.value = false
      captchaId.value = ''
      backgroundImage.value = ''
      slideImage.value = ''
      targetY.value = 0
      slideDistance.value = 0
      currentPosition.value = 0


  } catch (error) {
    console.error('登录失败:', error)
    loading.value = false
  }
}

// // 跳转到注册页面
// const goToRegister = () => {
//   router.push('/register')
// }

// 获取滑块验证码
const getSlideCaptcha = async () => {
  try {
    const response = await slideCaptcha({})
    if (response.code === '0' && response.data) {
      captchaId.value = response.data.captchaId
      backgroundImage.value = response.data.bgImage
      slideImage.value = response.data.slideImage
      targetY.value = response.data.targetY || 0
      expireTime.value = response.data.expireTime
      slideVerifyVisible.value = true
      verificationPassed.value = false
      currentPosition.value = 0
      slideDistance.value = 0
    } else {
      ElMessage.error('获取滑块验证码失败')
    }
  } catch (error) {
    console.error('获取滑块验证码失败:', error)
    ElMessage.error('获取滑块验证码失败')
  }
}

// 处理滑块拖动开始
const handleDragStart = () => {
  isDragging.value = true
}

// 处理滑块拖动中
const handleDragMove = (event: MouseEvent) => {
    if (!isDragging.value) return
    
    const container = document.querySelector('.slide-bar') as HTMLElement
    if (!container) return
    
    const rect = container.getBoundingClientRect()
    let position = event.clientX - rect.left
    // console.log("position:",position)
    // 限制拖动范围
    position = Math.max(0, Math.min(position, rect.width - 30))
    // 转换为slide-container中的位置（保持比例）
    // 固定宽度300px，滑块宽度50px，可移动范围250px
    currentPosition.value = (position / (rect.width - 30)) * 250 - 25
    // console.log("rect.width:",rect.width)
    // console.log("currentPosition:",currentPosition)
  }

// 处理滑块拖动结束
const handleDragEnd = async () => {
  isDragging.value = false
  slideDistance.value = currentPosition.value
  
  // 这里可以添加验证逻辑，判断拖动距离是否正确
  // 暂时简化处理，直接标记为验证通过
  verificationPassed.value = true
  slideVerifyVisible.value = false
  
  // 继续登录流程
  await handleLogin()
}

// 处理鼠标释放
const handleMouseUp = () => {
  if (isDragging.value) {
    handleDragEnd()
  }
}
</script>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-form-wrapper {
  width: 100%;
  max-width: 450px;
  background-color: #fff;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
  border: 1px solid #e8e8e8;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-title {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin-bottom: 8px;
}

.login-subtitle {
  font-size: 14px;
  color: #666;
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  background-color: #409EFF;
}

.register-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #666;
}

.register-link span {
  margin-right: 8px;
}

/* 响应式设计 */
@media (max-width: 576px) {
  .login-form-wrapper {
    padding: 30px 20px;
  }
  
  .login-title {
    font-size: 24px;
  }
}

/* 滑块验证样式 */
.slide-verification-container {
  padding: 20px;
}

.slide-hint {
  text-align: center;
  margin-bottom: 20px;
  font-size: 14px;
  color: #666;
}

.slide-container {
  position: relative;
  width: 300px;
  height: 200px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  margin: 0 auto;
}

.slide-background {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
}

.slide-block {
  position: absolute;
  top: 0;
  left: 0;
  width: 50px;
  height: 100%;
  background-color: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.slide-image {
  width: 50rpx;
  height: 50rpx;
}

/* 底部滑块样式 */
.slide-bar {
  position: relative;
  width: 100%;
  height: 40px;
  margin-top: 20px;
  cursor: pointer;
}

.slide-bar-track {
  width: 100%;
  height: 6px;
  background-color: #e8e8e8;
  border-radius: 3px;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

.slide-bar-thumb {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  background-color: #409EFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  transition: background-color 0.2s ease;
}

.slide-bar-thumb:hover {
  background-color: #66B1FF;
}

.slide-bar-thumb:active {
  background-color: #3A8EE6;
}

.slide-bar-thumb svg {
  fill: white;
}
</style>
