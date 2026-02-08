<template>
  <div class="products-container">
    <!-- 筛选条件 -->
    <el-card shadow="hover" class="filter-card">
      <div class="filter-header">
        <h3>商品筛选</h3>
        <el-button type="primary" @click="addProduct">
          <el-icon><Plus /></el-icon>
          新增商品
        </el-button>
      </div>
      <el-form :model="searchForm" inline>
        <el-form-item label="商品名称">
          <el-input v-model="searchForm.goodsName" placeholder="请输入商品名称" style="width: 200px" />
        </el-form-item>
        <el-form-item label="商品分类" prop="category">
            <el-select v-model="searchForm.category" placeholder="请选择商品分类" style="width: 200px" @change="handleCategoryChange">
              <el-option label="全部" :value="0" />
              <el-option v-for="item in categoriesList" :key="item.gcId" :label="item.gcName"
                :value="item.gcId" />
            </el-select>
        </el-form-item>
        <el-form-item label="商品状态">
          <el-select v-model="searchForm.goodsState" placeholder="请选择商品状态" style="width: 150px">
            <el-option label="全部" :value="0" />
            <el-option label="上架" :value="1" />
            <el-option label="下架" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序方式">
          <el-select v-model="searchForm.sort" placeholder="请选择排序方式" style="width: 150px">
            <el-option label="升序" :value="0" />
            <el-option label="降序" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 商品列表 -->
    <el-card shadow="hover" class="products-card">
      <div class="table-container">
        <el-table :data="productsList" stripe style="width: 100%">
          <el-table-column label="序号" width="80" >
            <template #default="scope">
              {{ pagination.pageSize * (pagination.currentPage - 1) + scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column prop="gsName" label="商品名称" width="220" >
            <template #default="scope">
              <div class="product-info">
                <img :src="scope.row.gsImageFile || 'https://via.placeholder.com/60'" alt="商品图片" class="product-image" />
                <span>{{ scope.row.gsName }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="gcName" label="商品分类" />
           <el-table-column prop="gsSort" label="排序" />
          <el-table-column prop="gsPrice" label="价格" >
            <template #default="scope">¥{{ scope.row.gsPrice.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="gsStock" label="库存" />
          <el-table-column prop="gsMultiple" label="最小购买" />
          <el-table-column prop="gsSalesNum" label="销量" />
          <el-table-column prop="gsState" label="状态" >
            <template #default="scope">
              <el-tag :type="scope.row.gsState === 1 ? 'success' : 'info'">
                {{ scope.row.gsState === 1 ? '上架' : '下架' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="180" >
            <template #default="scope">
              <span v-if="scope.row.createTime">
                {{ dayjs(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') }}
              </span>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" width="200" >
            <template #default="scope">
              <el-button type="primary" size="small" @click="viewProduct(scope.row)">查看</el-button>
              <el-button size="small" @click="editProduct(scope.row)">编辑</el-button>
              <el-button :type="scope.row.gsState === 1 ? 'warning' : 'success'" size="small" @click="toggleStatus(scope.row)">
                {{ scope.row.gsState === 1 ? '下架' : '上架' }}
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
  </div>

  <!-- 商品表单对话框 -->
  <el-dialog
    v-model="productDialogVisible"
    :title="isEditMode ? '编辑商品' : '新增商品'"
    width="70%"
    @close="handleDialogClose"
  >
    <el-form
      ref="productFormRef"
      :model="productForm"
      :rules="productFormRules"
      label-position="top"
    >
       <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="商品名称" prop="gsName">
            <el-input v-model="productForm.gsName" placeholder="请输入商品名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商品价格" prop="gsPrice">
            <el-input-number v-model="productForm.gsPrice" :min="0.01" :step="0.01" :precision="2"
              style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商品分类" prop="gcId">
            <el-select v-model="productForm.gcId" placeholder="请选择商品分类" style="width: 100%">
              <el-option v-for="category in categoriesList" :key="category.gcId" :label="category.gcName"
                :value="category.gcId" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商品状态" prop="gsState">
            <el-select v-model="productForm.gsState" placeholder="请选择商品状态" style="width: 100%">
              <el-option label="上架" :value="1" />
              <el-option label="下架" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="排序" prop="gsSort">
            <el-input-number v-model="productForm.gsSort" :min="0" :step="1" style="width: 100%" placeholder="请输入排序值" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="库存" prop="gsStock">
            <el-input-number v-model="productForm.gsStock" :min="0" :step="1" style="width: 100%" placeholder="请输入库存数量" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="最小购买数量" prop="gsMultiple">
            <el-input-number v-model="productForm.gsMultiple" :min="1" :step="1" style="width: 100%" placeholder="请输入最小购买数量" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="商品简介" prop="gsInstructions">
            <el-input v-model="productForm.gsInstructions" type="textarea" :rows="3" placeholder="请输入商品简介" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="主图" prop="gsImageFile">
            <el-upload
              v-model:file-list="mainImageList"
              action="#"
              list-type="picture"
              :auto-upload="true"
              :show-file-list="true"
              :before-upload="beforeUploadMainImage"
            >
              <el-button type="primary">
                <el-icon><Plus /></el-icon>
                上传主图
              </el-button>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="其他图片" prop="gsOtherImageFile">
            <el-upload
              v-model:file-list="otherImagesList"
              action="#"
              list-type="picture"
              :auto-upload="true"
              :show-file-list="true"
              :before-upload="beforeUploadOtherImage"
              :on-remove="handleRemoveOtherImage"
              multiple
            >
              <el-button type="primary">
                <el-icon><Plus /></el-icon>
                上传其他图片
              </el-button>
            </el-upload>
            <div class="text-xs text-gray-500 mt-1">支持多张图片，上传后将以逗号分隔</div>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 商品规格 -->
      <el-card shadow="hover" class="form-card mt-4">
        <div class="card-header">
          <h4>商品规格</h4>
          <el-button type="primary" size="small" @click="addSpec">
            <el-icon><Plus /></el-icon>
            添加规格
          </el-button>
        </div>
        <div v-for="(spec, index) in productForm.goodsDetails" :key="index" class="spec-item" >
          <el-divider />
          <el-row :gutter="20">
              <el-col :span="1" class="spec-index">
                <div class="spec-index-number">
                  {{ index + 1 }}
                </div>
              </el-col>
            
            <el-col :span="6">
              <el-form-item 
                :label="`规格名称 ${index + 1}`" 
                :prop="`goodsDetails.${index}.gdName`"
                :rules="[
                  { required: true, message: '请输入规格名称', trigger: 'blur' },
                  { min: 1, max: 50, message: '规格名称长度在 1 到 50 个字符', trigger: 'blur' }
                ]"
              >
                <el-input v-model="(spec as any).gdName" placeholder="请输入规格名称" />
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item 
                :label="`规格价格 ${index + 1}`" 
                :prop="`goodsDetails.${index}.gdPrice`"
                :rules="[
                  { required: true, message: '请输入规格价格', trigger: 'blur' },
                  { type: 'number', min: 0.01, message: '规格价格必须大于0', trigger: 'blur' }
                ]"
              >
                <el-input-number
                  v-model="(spec as any).gdPrice"
                  :min="0.01"
                  :step="0.01"
                  :precision="2"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item 
                :label="`规格库存 ${index + 1}`" 
                :prop="`goodsDetails.${index}.gdStock`"
                :rules="[
                  { required: true, message: '请输入规格库存', trigger: 'blur' },
                  { type: 'number', min: 0, message: '规格库存必须大于等于0', trigger: 'blur' }
                ]"
              >
                <el-input-number
                  v-model="(spec as any).gdStock"
                  :min="0"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item 
                :label="`最小购买 ${index + 1}`" 
                :prop="`goodsDetails.${index}.gdMultiple`"
                :rules="[
                  { required: true, message: '请输入最小购买数量', trigger: 'blur' },
                  { type: 'number', min: 1, message: '最小购买数量必须大于0', trigger: 'blur' }
                ]"
              >
                <el-input-number
                  v-model="(spec as any).gdMultiple"
                  :min="1"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="2">
              <el-button
                type="danger"
                size="small"
                @click="removeSpec(index)"
                style="margin-top: 34px"
              >
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </el-col>
          </el-row>
        </div>
      </el-card>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="productDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProduct">保存</el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 商品详情查看对话框 -->
  <el-dialog
    v-model="viewProductDialogVisible"
    title="商品详情"
    width="70%"
  >
    <el-descriptions :column="2" border>
      <!-- <el-descriptions-item label="商品ID">{{ viewProductData?.gsId || '--' }}</el-descriptions-item> -->
      <el-descriptions-item label="商品名称">{{ viewProductData?.gsName || '--' }}</el-descriptions-item>
      <el-descriptions-item label="商品价格">{{ viewProductData?.gsPrice || 0 }}元</el-descriptions-item>
      <el-descriptions-item label="商品分类">
        <template #default>
          <span v-if="viewProductData?.gcName">{{ viewProductData.gcName }}</span>
          <span v-else>--</span>
        </template>
      </el-descriptions-item>
      <el-descriptions-item label="商品状态">
        <template #default>
          <el-tag :type="viewProductData?.gsState === 1 ? 'success' : 'info'">
            {{ viewProductData?.gsState === 1 ? '上架' : '下架' }}
          </el-tag>
        </template>
      </el-descriptions-item>
      <el-descriptions-item label="商品库存">{{ viewProductData?.gsStock || 0 }}</el-descriptions-item>
      <el-descriptions-item label="商品销量">{{ viewProductData?.gsSalesNum || 0 }}</el-descriptions-item>
      <el-descriptions-item label="点击量">{{ viewProductData?.gsClickNum || 0 }}</el-descriptions-item>
      <el-descriptions-item label="排序值">{{ viewProductData?.gsSort || 0 }}</el-descriptions-item>
      <el-descriptions-item label="最小购买数量">{{ viewProductData?.gsMultiple || 1 }}</el-descriptions-item>
      <el-descriptions-item label="商品简介" :span="2">
        <template #default>
          <div v-if="viewProductData?.gsInstructions" class="text-content">{{ viewProductData.gsInstructions }}</div>
          <span v-else>--</span>
        </template>
      </el-descriptions-item>
      <el-descriptions-item label="主图" :span="2">
        <template #default>
          <el-image 
            v-if="viewProductData?.gsImageFile" 
            :src="viewProductData.gsImageFile" 
            fit="cover" 
            style="width: 200px; height: 200px" 
          />
          <span v-else>--</span>
        </template>
      </el-descriptions-item>
      <el-descriptions-item label="其他图片" :span="2">
        <template #default>
          <div v-if="viewProductData?.gsOtherImageFile" class="other-images">
            <el-image 
              v-for="(image, index) in viewProductData.gsOtherImageFile.split(',')" 
              :key="index" 
              :src="image.trim()" 
              fit="cover" 
              style="width: 150px; height: 150px; margin-right: 10px; margin-bottom: 10px" 
            />
          </div>
          <span v-else>--</span>
        </template>
      </el-descriptions-item>
    </el-descriptions>
    
    <!-- 商品规格 -->
    <el-card shadow="hover" class="form-card mt-4" v-if="viewProductData?.goodsDetails && viewProductData.goodsDetails.length > 0">
      <div class="card-header">
        <h4>商品规格</h4>
      </div>
      <el-table :data="viewProductData.goodsDetails" stripe style="width: 100%">
        <el-table-column prop="gdName" label="规格名称" />
        <el-table-column prop="gdPrice" label="规格价格" />
        <el-table-column prop="gdStock" label="规格库存" />
        <el-table-column prop="gdMultiple" label="最小购买数量" />
      </el-table>
    </el-card>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="viewProductDialogVisible = false">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules, UploadFile } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { getGoodsList, saveGoods } from '../../api/goods'
import { getGoodsCategoryList } from '../../api/goodsCategory'
import { saveGoodsPic } from '../../api/files'
import { pictureServerBaseUrl } from '../../utils/axios'
import dayjs from 'dayjs'

const baseImgFolder = JSON.parse(localStorage.getItem('userInfo') || '{}').wechatCode || ''

// 搜索表单
const searchForm = reactive({
  goodsName: '',
  category: 0,
  categoryName: '',
  goodsState: 0,
  sort: 0
})

// 商品列表数据
const productsList = ref<any[]>([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 商品分类列表
const categoriesList = ref<any[]>([])

// 商品表单对话框
const productDialogVisible = ref(false)
const isEditMode = ref(false)
const productFormRef = ref<FormInstance | null>(null)

// 商品表单数据
const productForm = reactive({
  gsId: '',
  gsName: '',
  gsPrice: 0,
  gsSalesNum: 0,
  gsClickNum: 0,
  gcId: '',
  gsImageFile: null as string | null,
  gsInstructions: null as string | null,
  gsSort: 0,
  gsState: 1,
  gsStock: 0,
  gsOtherImageFile: null as string | null,
  gsMultiple: 1,
  goodsDetails: []
})

// 图片文件列表
const mainImageList = ref<UploadFile[]>([])
const otherImagesList = ref<UploadFile[]>([])
// 存储其他图片的base64字符串数组
const otherImagesBase64 = ref<string[]>([])

// 商品详情查看相关
const viewProductDialogVisible = ref(false)
const viewProductData = ref<any>(null)


// 商品表单验证规则
const productFormRules = reactive<FormRules>({
  gsName: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 1, max: 100, message: '商品名称长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  gsPrice: [
    { required: true, message: '请输入商品价格', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '商品价格必须大于0', trigger: 'blur' }
  ],
  gcId: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  gsState: [
    { required: true, message: '请选择商品状态', trigger: 'change' }
  ],
  gsStock: [
    { required: true, message: '请输入商品库存', trigger: 'blur' },
    { type: 'number', min: 0, message: '商品库存必须大于等于0', trigger: 'blur' }
  ],
  gsSort: [
    { type: 'number', min: 0, message: '排序值必须大于等于0', trigger: 'blur' }
  ],
  gsImageFile: [
    { required: true, message: '请上传商品主图', trigger: 'change' }
  ],
  gsMultiple: [
    { required: true, message: '请输入最小购买数量', trigger: 'blur' },
    { type: 'number', min: 1, message: '最小购买数量必须大于0', trigger: 'blur' }
  ]

})

// 获取商品列表
const fetchProducts = async () => {
  try {
    // 处理商品状态
    const goodsState = searchForm.goodsState ? Number(searchForm.goodsState) : 0
    
    // 处理category可能是对象的情况
    const actualCategoryParam = typeof searchForm.category === 'object' ? (searchForm.category as any).gcId || 0 : searchForm.category
    
    const params = {
      goodsName: searchForm.goodsName,
      category: actualCategoryParam,
      categoryName: searchForm.categoryName,
      goodsState: goodsState,
      sort: searchForm.sort,
      pageSize: pagination.pageSize,
      pageNumber: pagination.currentPage
    }
    // console.log('请求参数:', params)
    const response = await getGoodsList(params)
    // console.log('商品列表响应:', response)
    if (response.success && response.code === '0') {
      // 确保response.data是可迭代的数组
      // 检查数据结构，API响应可能嵌套在response.data.data中
      const data = Array.isArray(response.data.data) ? response.data.data : Array.isArray(response.data) ? response.data : []
      if (data.length > 0) {
        data.map((item: any) => {
          item.gsImageFile = `${pictureServerBaseUrl}${item.gsImageFile || ''}`,
          item.gsOtherImageFile = item.gsOtherImageFile?.split(',').map((item: any) => `${pictureServerBaseUrl}${item.trim() || ''}`).join(',')
        })
      }

      productsList.value = data
      pagination.total = response.data.count || response.total || 0
    } else {
      ElMessage.error('获取商品列表失败：' + response.message)
    }
  } catch (error: any) {
    console.error('获取商品列表失败:', error)
    ElMessage.error('获取商品列表失败：' + error.message)
  }
}

// 获取商品分类列表
const getCategories = async () => {
  try {
    const response = await getGoodsCategoryList({ pageSize: 100, pageNumber: 1 })
    
    if (response.success && response.code === '0') {
      // 确保response.data是可迭代的数组
      // 检查数据结构，API响应可能嵌套在response.data.data中
      const data = Array.isArray(response.data.data) ? response.data.data : Array.isArray(response.data) ? response.data : []
      categoriesList.value = data
    } else {
      ElMessage.error('获取商品分类失败：' + response.message)
    }
  } catch (error: any) {
    ElMessage.error('获取商品分类失败：' + error.message)
  }
}

// 处理商品分类变化
const handleCategoryChange = (value: any) => {
  
  if (value) {
    // 处理value可能是对象的情况
    const actualValue = typeof value === 'object' ? value.gcId : value
   // console.log('实际ID值:', actualValue)
   // console.log('实际ID值类型:', typeof actualValue)
    
    const selectedCategory = categoriesList.value.find(category => {
      // 处理category.gcId可能是对象的情况
      const categoryId = typeof category.gcId === 'object' ? category.gcId.gcId : category.gcId
      return categoryId === actualValue
    })
    
    if (selectedCategory) {
      searchForm.categoryName = selectedCategory.gcName
    } else {
      searchForm.categoryName = ''
    }
  } else {
    searchForm.categoryName = ''
  }
}

const beforeUploadMainImage =(file: any) => {
  // 验证文件类型和大小
      const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
      const isLt2M = file.size / 1024 / 1024 < 2
      
      if (!isJPG) {
        ElMessage.error('只能上传 JPG/PNG 格式的图片')
        return false
      }
      if (!isLt2M) {
        ElMessage.error('图片大小不能超过 2MB')
        return false
      }
      
      // 使用FileReader将图片转换为二进制数据
      const reader = new FileReader()
      reader.onload = (e) => {
        // 将二进制数据保存到form中
        productForm.gsImageFile = (e.target?.result as string) || ''
        // console.log("商品主图上传成功:", productForm.gsImageFile);
        // 更新文件列表以实现回显
        mainImageList.value = [{
          name: file.name,
          status: 'success',
          uid: Date.now(),
          url: (e.target?.result as string) || ''
        }]
        // 显示上传成功提示
       // ElMessage.success('商品主图上传成功')
      }
      reader.readAsDataURL(file)
      return false // 阻止默认上传行为
}

const beforeUploadOtherImage = (file: any) => {
  // 验证文件类型和大小
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isJPG) {
    ElMessage.error('只能上传 JPG/PNG 格式的图片')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB')
    return false
  }
  
  // 使用FileReader将图片转换为二进制数据
  const reader = new FileReader()
  reader.onload = (e) => {
    const imageUrl = (e.target?.result as string) || ''
    
    // 将base64字符串添加到otherImagesBase64数组中
    otherImagesBase64.value.push(imageUrl)
    
   // console.log("商品其他图片上传成功:", imageUrl)
   // console.log("其他图片base64数组:", otherImagesBase64.value)
    
    // 更新文件列表以实现回显，保留所有图片
    otherImagesList.value.push({
      name: file.name,
      status: 'success',
      uid: Date.now(),
      url: imageUrl
    })
    
    // 显示上传成功提示
    // ElMessage.success('商品其他图片上传成功')
  }
  reader.readAsDataURL(file)
  return false // 阻止默认上传行为
}

// 处理删除其他图片
const handleRemoveOtherImage = (file: UploadFile, fileList: UploadFile[]) => {
  // 更新文件列表
  otherImagesList.value = fileList
  
  // 更新otherImagesBase64数组，移除被删除图片的base64字符串
  if (file.url) {
    const index = otherImagesBase64.value.indexOf(file.url)
    if (index !== -1) {
      otherImagesBase64.value.splice(index, 1)
     // console.log("商品其他图片删除后，base64数组:", otherImagesBase64.value)
    }
  }
  
  // 由于我们不再使用productForm.gsOtherImageFile来存储待上传的图片，所以不需要再更新它
  // 只有在保存商品时，才会将上传后的图片地址用逗号分隔，赋值给productForm.gsOtherImageFile
  
  // 显示删除成功提示
  ElMessage.success('商品其他图片已删除')
}

// 页面加载时获取商品列表和分类
onMounted(() => {
  fetchProducts()
  getCategories()
})

// 重置商品表单
const resetProductForm = () => {
  productForm.gsId = ''
  productForm.gsName = ''
  productForm.gsPrice = 0
  productForm.gsSalesNum = 0
  productForm.gsClickNum = 0
  productForm.gcId = ''
  productForm.gsImageFile = null
  productForm.gsInstructions = null
  productForm.gsSort = 0
  productForm.gsState = 1
  productForm.gsStock = 0
  productForm.gsOtherImageFile = null
  productForm.goodsDetails = []
  
  // 清空图片文件列表
  mainImageList.value = []
  otherImagesList.value = []
  
  // 清空其他图片base64数组
  otherImagesBase64.value = []
}

// 新增商品
const addProduct = () => {
  isEditMode.value = false
  resetProductForm()
  productDialogVisible.value = true
}

// 查询
const handleSearch = () => {
  // 重置当前页为第1页
  pagination.currentPage = 1
  // 调用获取商品列表函数
  fetchProducts()
}

// 重置表单
const resetForm = () => {
  Object.assign(searchForm, {
    goodsName: '',
    category: 0,
    categoryName: '',
    goodsState: 0,
    sort: 0
  })
  // 重置当前页为第1页
  pagination.currentPage = 1
  // 调用获取商品列表函数
  fetchProducts()
}

// 查看商品
const viewProduct = (row: any) => {
  // 设置查看的商品数据
  viewProductData.value = { ...row }
  // 打开商品详情对话框
  viewProductDialogVisible.value = true
}

// 编辑商品
const editProduct = (row: any) => {
  isEditMode.value = true
  
  // 填充表单数据
  productForm.gsId = row.gsId || ''
  productForm.gsName = row.gsName || ''
  productForm.gsPrice = Number(row.gsPrice) || 0
  productForm.gsSalesNum = Number(row.gsSalesNum) || 0
  productForm.gsClickNum = Number(row.gsClickNum) || 0
  productForm.gcId = row.gcId || ''
  productForm.gsImageFile = row.gsImageFile || null
  productForm.gsInstructions = row.gsInstructions || null
  productForm.gsSort = row.gsSort !== undefined && row.gsSort !== null ? Number(row.gsSort) : 0
  productForm.gsState = Number(row.gsState) || 1
  productForm.gsStock = row.gsStock !== undefined && row.gsStock !== null ? Number(row.gsStock) : 0
  productForm.gsOtherImageFile = row.gsOtherImageFile || null
  productForm.gsMultiple = row.gsMultiple || 1
  
  // 处理商品规格
  if (Array.isArray(row.goodsDetails) && row.goodsDetails.length > 0) {
    productForm.goodsDetails = row.goodsDetails.map((item: any) => ({
      gdId: item.gdId || '',
      gdName: item.gdName || '',
      gdPrice: Number(item.gdPrice) || 0,
      gdStock: Number(item.gdStock) || 0,
      gdMultiple: Number(item.gdMultiple) || 1
    }))
  } else {
    // 如果商品没有规格，设置为空数组
    productForm.goodsDetails = []
  }
  
  // 初始化主图文件列表
  mainImageList.value = []
  if (productForm.gsImageFile) {
    mainImageList.value = [{
      uid: row.gsId,
      name: '主图',
      status: 'success',
      url: productForm.gsImageFile
    }]
  }
  
  // 初始化其他图片文件列表和base64数组
  otherImagesList.value = []
  otherImagesBase64.value = []
  if (productForm.gsOtherImageFile) {
    const otherImages = productForm.gsOtherImageFile.split(',')
    otherImagesList.value = otherImages.map((url: string, index: number) => ({
      uid: Date.now() + index,
      name: `其他图片${index + 1}`,
      status: 'success',
      url: url.trim()
    }))
    // 将现有的图片URL添加到otherImagesBase64数组中
    otherImagesBase64.value = otherImages.map((url: string) => url.trim())
  }
 // console.log("初始化后其他图片base64数组:", otherImagesBase64.value);
  
  // 打开对话框
  productDialogVisible.value = true
}

// 切换商品状态
const toggleStatus = async (row: any) => {
  const newState = row.gsState === 1 ? 2 : 1 // 1上架，2下架
  const newStatusText = newState === 1 ? '上架' : '下架'
 // console.log("切换商品状态:", newState, newStatusText)
  
  ElMessageBox.confirm(`确定要将商品 ${row.gsName} ${newStatusText} 吗？`, '状态变更', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: newStatusText === '上架' ? 'success' : 'warning'
  }).then(async () => {
    try {
      // 调用saveGoods接口切换商品状态
      const response = await saveGoods({
        gsId: row.gsId,
        gsState: newState
      })
      if (response.success && response.code === '0') {
        ElMessage.success(`商品已${newStatusText}`)
        fetchProducts() // 刷新商品列表
      } else {
        ElMessage.error('商品状态切换失败')
      }
    } catch (error: any) {
      console.error('商品状态切换失败:', error)
      ElMessage.error('商品状态切换失败：' + error.message)
    }
  }).catch(() => {
    // 取消操作
  })
}

// 对话框关闭处理
const handleDialogClose = () => {
  if (productFormRef.value) {
    productFormRef.value.resetFields()
  }
  // 完全重置表单数据
  resetProductForm()
  // 重置编辑模式
  isEditMode.value = false
}

// 添加规格
const addSpec = () => {
  (productForm.goodsDetails as any[]).push({
    gdId: '',
    gdName: '',
    gdPrice: 0,
    gdStock: 0,
    gdMultiple: 1
  })
}

// 删除规格
const removeSpec = (index: number) => {
  // 允许删除所有规格，没有数量限制
  productForm.goodsDetails.splice(index, 1)
  ElMessage.success('规格已删除')
}

// 保存商品
const saveProduct = async () => {
  // console.log('开始保存商品，当前表单数据:', productForm)
  if (productFormRef.value) {
    await productFormRef.value.validate(async (valid) => {
      // console.log('表单验证结果:', valid)
      if (valid) {
        try {
          let mainImageUploaded = true

          // 上传主图
          if (productForm.gsImageFile?.includes('data:image')) {
            const request = {
              fileName: `${baseImgFolder}\/${Date.now().toString()}`,
              base64Str: productForm.gsImageFile
            }
            //console.log("主图上传请求:", request);
            const mainImageResponse = await saveGoodsPic(request)
           // console.log("主图上传响应:", mainImageResponse);
            if (mainImageResponse.code === '0') {
              productForm.gsImageFile = `${mainImageResponse.data}`
            //  console.log("pictureServerBaseUrl:", pictureServerBaseUrl);
            //  console.log("gsImageFile:", productForm.gsImageFile);
            } else {
              ElMessage.error('主图上传失败')
              mainImageUploaded = false
              return // 主图上传失败，停止执行
            }
          }
          else if (productForm.gsImageFile?.includes(pictureServerBaseUrl)) {
            productForm.gsImageFile = productForm.gsImageFile.replace(pictureServerBaseUrl, '')
          }
          // 上传其他图片
          if (mainImageUploaded && otherImagesBase64.value.length > 0) {
           // console.log("其他图片base64数组:", otherImagesBase64.value);
           // console.log("base64数组长度:", otherImagesBase64.value.length);
            
            // 获取当前所有的其他图片地址
            const currentOtherImages = productForm.gsOtherImageFile ? productForm.gsOtherImageFile.split(',') : []
           // console.log("当前其他图片地址:", currentOtherImages);
            
            // 创建一个新的数组来存储处理后的图片地址
            const processedImageUrls: string[] = []
            
            // 使用for...of循环确保异步操作按顺序执行
            for (let i = 0; i < otherImagesBase64.value.length; i++) {
              const element = otherImagesBase64.value[i];
              
              // 如果是base64格式，上传并更新为http地址
              if (element.includes('data:image')) {
                const request = {
                  fileName: `${baseImgFolder}\/${Date.now().toString()}`,
                  base64Str: element
                }
                //console.log("其他图片上传请求:", request);
                
                try {
                  const otherImageResponse = await saveGoodsPic(request)
                 // console.log("其他图片上传响应:", otherImageResponse);
                  
                  if (otherImageResponse.code === '0') {
                    const imageUrl = `${otherImageResponse.data}`
                  //  console.log("imageUrl:", imageUrl);
                    processedImageUrls.push(imageUrl)
                  } else {
                    ElMessage.error('其他图片上传失败')
                    break // 其他图片上传失败，停止执行
                  }
                } catch (error) {
                  console.error('上传其他图片失败:', error)
                  ElMessage.error('其他图片上传失败')
                  break // 其他图片上传失败，停止执行
                }
              } else if (element.startsWith(pictureServerBaseUrl)) {
                // 如果已经是http地址，直接使用
               // console.log("其他图片已经是http地址:", element);
                processedImageUrls.push(element.replace(pictureServerBaseUrl, ''))
              } else if (currentOtherImages[i]) {
                // 如果既不是base64也不是http，且当前有对应的图片地址，使用当前的图片地址
               // console.log("使用当前其他图片地址:", currentOtherImages[i]);
                processedImageUrls.push(currentOtherImages[i])
              }
            }

           // console.log("处理后的图片地址:", processedImageUrls);
            // 将处理后的图片地址用逗号分隔，赋值给productForm.gsOtherImageFile
            if (processedImageUrls.length > 0) {
              productForm.gsOtherImageFile = processedImageUrls.join(',')
            } else {
              productForm.gsOtherImageFile = null
            }
          }

          // 只有在所有图片上传成功后才调用saveGoods API
          if (mainImageUploaded) {
            // 打印完整的商品表单数据，使用JSON.stringify确保显示所有嵌套数据
            // console.log('=== 保存商品：开始发送数据到API ===')
            // console.log('商品表单数据（完整JSON）:', JSON.stringify(productForm, null, 2))
            
            // 发送API请求
            const response = await saveGoods(productForm)
            
            // 打印API响应
            // console.log('=== 保存商品：API响应 ===')
            // console.log('保存商品响应（完整JSON）:', JSON.stringify(response, null, 2))
            
            if (response.success && response.code === '0') {
              ElMessage.success(isEditMode.value ? '商品修改成功' : '商品新增成功')
              productDialogVisible.value = false
              fetchProducts() // 刷新商品列表
            } else {
              ElMessage.error(isEditMode.value ? '商品修改失败' : '商品新增失败')
            }
          }
        } catch (error: any) {
          console.error('保存商品失败:', error)
          ElMessage.error('保存商品失败：' + error.message)
        }
      }
    })
  }
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  // 调用获取商品列表函数
  fetchProducts()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  // 调用获取商品列表函数
  fetchProducts()
}
</script>

<style scoped>
.products-container {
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

.products-card {
  display: flex;
  flex-direction: column;
}

.table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-image {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 20px;
}

/* 表单样式 */
.form-card {
  margin-bottom: 20px;
}

.mt-4 {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.card-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.spec-item {
  margin-bottom: 10px;
}

.spec-index {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 11px;
}

.spec-index-number {
  background-color: #f0f9ff;
  color: #3b82f6;
  font-weight: bold;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  min-width: 32px;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
