<template>
  <div class="container">
    <!-- 头部 -->
    <div class="header">
      <div class="header-content">
        <div class="header-text">
          <h1 class="title">🏠 房屋管理</h1>
          <p class="subtitle">轻松管理您的出租房源</p>
        </div>
        <button class="settings-btn" @click="showSettings = true">
          <span>⚙️</span>
        </button>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-filter">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="搜索小区名称..." 
          class="search-input"
        />
      </div>
      <div class="filter-box">
        <select v-model="rentalStatusFilter" class="filter-select">
          <option value="0">全部状态</option>
          <option value="1">已出租</option>
          <option value="2">未出租</option>
        </select>
        <select v-model="rentalTypeFilter" class="filter-select">
          <option value="0">全部类型</option>
          <option value="1">整租</option>
          <option value="2">合租</option>
        </select>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="stats">
      <div class="stat-item">
        <span class="stat-number">{{ houses.length }}</span>
        <span class="stat-label">总房源</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">{{ rentedCount }}</span>
        <span class="stat-label">已出租</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">{{ availableCount }}</span>
        <span class="stat-label">未出租</span>
      </div>
    </div>

    <!-- 房屋列表 -->
    <div class="house-list">
      <div 
        v-for="house in filteredHouses" 
        :key="house.id" 
        class="house-card"
        @click="navigateToHouse(house.id)"
      >
        <div class="house-header">
          <div class="house-title">
            <span class="community-name">{{ house.communityName }}</span>
            <span class="house-address">{{ house.buildingNumber }} {{ house.unitNumber }}</span>
          </div>
          <div class="house-badges">
            <span 
              class="badge"
              :class="house.rentalStatus === 1 ? 'badge-rented' : 'badge-available'"
            >
              {{ rentalStatusOptions[house.rentalStatus - 1]?.label || '未知' }}
            </span>
            <span class="badge badge-type">
              {{ rentalTypeOptions[house.rentalType - 1]?.label || '未知' }}
            </span>
          </div>
        </div>
        
        <div v-if="house.remark" class="house-remark">
          💬 {{ house.remark }}
        </div>

        <div v-if="house.rentalType === 2 && house.rooms?.length > 0" class="rooms-preview">
          <span class="rooms-count">{{ house.rooms.length }} 个房间</span>
          <div class="rooms-status">
            <span class="room-dot rented">{{ rentedRoomsCount(house) }} 已租</span>
            <span class="room-dot available">{{ availableRoomsCount(house) }} 未租</span>
          </div>
        </div>

        <div v-if="house.rentalStatus === 1 && house.rentalInfo" class="rental-preview">
          <span class="rent-amount">¥{{ house.rentalInfo.rent }}/月</span>
          <span class="rent-period">{{ house.rentalInfo.startDate }} 至 {{ house.rentalInfo.endDate }}</span>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="filteredHouses.length === 0" class="empty-state">
        <div class="empty-icon">🏠</div>
        <p class="empty-text">暂无房屋信息</p>
        <p class="empty-subtext">点击右下角按钮添加您的第一套房源</p>
      </div>
    </div>

    <!-- 添加按钮 -->
    <button class="add-button" @click="navigateToAdd">
      <span class="add-icon">+</span>
    </button>

    <!-- 设置模态框 -->
    <div v-if="showSettings" class="modal-overlay" @click="closeSettings">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">⚙️ 数据管理</h2>
          <button class="modal-close" @click="closeSettings">✕</button>
        </div>
        
        <div class="modal-body">
          <!-- 导出数据 -->
          <div class="data-section">
            <div class="section-header">
              <span class="section-icon">📤</span>
              <h3 class="section-title">导出数据</h3>
            </div>
            <p class="section-desc">将所有房屋数据导出为 JSON 文件，可用于备份或迁移到其他设备。</p>
            <button class="action-btn export-btn" @click="exportData">
              <span>📥</span>
              <span>导出数据</span>
            </button>
          </div>

          <!-- 导入数据 -->
          <div class="data-section">
            <div class="section-header">
              <span class="section-icon">📥</span>
              <h3 class="section-title">导入数据</h3>
            </div>
            <p class="section-desc">从 JSON 文件导入数据，将覆盖当前所有数据，请谨慎操作。</p>
            <div class="import-actions">
              <input 
                type="file" 
                ref="fileInput"
                accept=".json"
                @change="handleFileSelect"
                style="display: none"
              />
              <button class="action-btn import-btn" @click="triggerFileSelect">
                <span>📤</span>
                <span>选择文件</span>
              </button>
              <div v-if="selectedFile" class="file-info">
                <span class="file-name">{{ selectedFile.name }}</span>
                <button class="confirm-import-btn" @click="confirmImport">
                  确认导入
                </button>
              </div>
            </div>
          </div>

          <!-- 警告提示 -->
          <div class="warning-box">
            <span class="warning-icon">⚠️</span>
            <div class="warning-content">
              <p class="warning-title">重要提示</p>
              <p class="warning-text">导入数据将完全覆盖当前数据，建议先导出备份。</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 提示消息 -->
    <div v-if="toast.show" class="toast" :class="toast.type">
      <span class="toast-icon">{{ toast.icon }}</span>
      <span class="toast-message">{{ toast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storage } from '../../utils/storage.js'

const router = useRouter()
const houses = ref([])
const searchQuery = ref('')
const rentalStatusFilter = ref('0')
const rentalTypeFilter = ref('0')
const showSettings = ref(false)
const selectedFile = ref(null)
const fileInput = ref(null)
const toast = ref({
  show: false,
  message: '',
  type: 'success',
  icon: ''
})

const rentalStatusOptions = [
  { value: 1, label: '已出租' },
  { value: 2, label: '未出租' }
]

const rentalTypeOptions = [
  { value: 1, label: '整租' },
  { value: 2, label: '合租' }
]

// 统计已出租数量
const rentedCount = computed(() => {
  return houses.value.filter(h => h.rentalStatus === 1).length
})

// 统计未出租数量
const availableCount = computed(() => {
  return houses.value.filter(h => h.rentalStatus === 2).length
})

// 过滤后的房屋列表
const filteredHouses = computed(() => {
  return houses.value.filter(house => {
    // 搜索小区名称
    const matchSearch = house.communityName?.toLowerCase().includes(searchQuery.value.toLowerCase())
    // 过滤出租状态
    const matchStatus = rentalStatusFilter.value === '0' || house.rentalStatus === parseInt(rentalStatusFilter.value)
    // 过滤出租类型
    const matchType = rentalTypeFilter.value === '0' || house.rentalType === parseInt(rentalTypeFilter.value)
    return matchSearch && matchStatus && matchType
  })
})

// 统计房间已租数量
const rentedRoomsCount = (house) => {
  return house.rooms?.filter(r => r.rentalStatus === 1).length || 0
}

// 统计房间未租数量
const availableRoomsCount = (house) => {
  return house.rooms?.filter(r => r.rentalStatus === 2).length || 0
}

// 加载房屋数据
const loadHouses = () => {
  const data = storage.get('houses', { houses: [], version: '1.0', lastModified: new Date().toISOString() })
  houses.value = data.houses
}

// 跳转到房屋详情
const navigateToHouse = (id) => {
  router.push(`/pages/house/house?id=${id}`)
}

// 跳转到添加页面
const navigateToAdd = () => {
  router.push('/pages/add/add')
}

// 关闭设置模态框
const closeSettings = () => {
  showSettings.value = false
  selectedFile.value = null
}

// 显示提示消息
const showToast = (message, type = 'success') => {
  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️'
  }
  toast.value = {
    show: true,
    message,
    type,
    icon: icons[type]
  }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

// 导出数据
const exportData = () => {
  try {
    const data = storage.get('houses', { houses: [], version: '1.0', lastModified: new Date().toISOString() })
    
    // 创建 Blob 对象
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    
    // 创建下载链接
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    
    // 生成文件名（包含日期时间）
    const now = new Date()
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
    link.download = `房屋管理数据_${dateStr}.json`
    
    // 触发下载
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    showToast('数据导出成功', 'success')
  } catch (error) {
    console.error('导出失败:', error)
    showToast('导出失败，请重试', 'error')
  }
}

// 触发文件选择
const triggerFileSelect = () => {
  fileInput.value.click()
}

// 处理文件选择
const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    if (!file.name.endsWith('.json')) {
      showToast('请选择 JSON 文件', 'error')
      return
    }
    selectedFile.value = file
  }
}

// 确认导入
const confirmImport = () => {
  if (!selectedFile.value) {
    showToast('请先选择文件', 'warning')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      
      // 验证数据格式
      if (!data.houses || !Array.isArray(data.houses)) {
        showToast('文件格式不正确', 'error')
        return
      }
      
      // 保存数据
      data.lastModified = new Date().toISOString()
      storage.set('houses', data)
      
      // 重新加载数据
      loadHouses()
      
      // 关闭模态框
      closeSettings()
      
      showToast('数据导入成功', 'success')
    } catch (error) {
      console.error('导入失败:', error)
      showToast('文件解析失败，请检查文件格式', 'error')
    }
  }
  
  reader.onerror = () => {
    showToast('文件读取失败', 'error')
  }
  
  reader.readAsText(selectedFile.value)
}

// 页面加载时获取数据
onMounted(() => {
  loadHouses()
})
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  padding-bottom: 100px;
}

/* 头部 */
.header {
  margin-bottom: 24px;
  color: white;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-text {
  flex: 1;
}

.title {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.subtitle {
  font-size: 14px;
  opacity: 0.9;
}

.settings-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.settings-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

/* 搜索和筛选 */
.search-filter {
  background: white;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.search-box {
  position: relative;
  margin-bottom: 16px;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
}

.search-input {
  width: 100%;
  padding: 14px 14px 14px 48px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.3s ease;
  outline: none;
}

.search-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.filter-box {
  display: flex;
  gap: 12px;
}

.filter-select {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  outline: none;
  transition: all 0.3s ease;
}

.filter-select:focus {
  border-color: #667eea;
}

/* 统计信息 */
.stats {
  display: flex;
  justify-content: space-around;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  color: white;
}

.stat-number {
  display: block;
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  opacity: 0.9;
}

/* 房屋列表 */
.house-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.house-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: all 0.3s ease;
}

.house-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.house-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.house-title {
  flex: 1;
}

.community-name {
  display: block;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.house-address {
  font-size: 14px;
  color: #666;
}

.house-badges {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  text-align: center;
}

.badge-rented {
  background: #e8f5e9;
  color: #2e7d32;
}

.badge-available {
  background: #fff3e0;
  color: #ef6c00;
}

.badge-type {
  background: #e3f2fd;
  color: #1565c0;
}

.house-remark {
  font-size: 13px;
  color: #666;
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f5f5f5;
  border-radius: 8px;
}

.rooms-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 10px;
  margin-bottom: 12px;
}

.rooms-count {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.rooms-status {
  display: flex;
  gap: 12px;
}

.room-dot {
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 12px;
}

.room-dot.rented {
  background: #e8f5e9;
  color: #2e7d32;
}

.room-dot.available {
  background: #fff3e0;
  color: #ef6c00;
}

.rental-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
  border-radius: 10px;
}

.rent-amount {
  font-size: 18px;
  font-weight: bold;
  color: #667eea;
}

.rent-period {
  font-size: 12px;
  color: #666;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: white;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.8;
}

.empty-text {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
}

.empty-subtext {
  font-size: 14px;
  opacity: 0.8;
}

/* 添加按钮 */
.add-button {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-button:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 30px rgba(102, 126, 234, 0.5);
}

.add-icon {
  font-size: 32px;
  font-weight: 300;
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 2px solid #f0f0f0;
}

.modal-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.modal-close {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f5f5f5;
  border: none;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: #e0e0e0;
}

.modal-body {
  padding: 24px;
}

.data-section {
  margin-bottom: 28px;
}

.data-section:last-of-type {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.section-icon {
  font-size: 22px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.section-desc {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 16px;
}

.action-btn {
  width: 100%;
  padding: 14px 20px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.export-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.export-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.import-btn {
  background: white;
  border: 2px solid #667eea;
  color: #667eea;
}

.import-btn:hover {
  background: #667eea10;
}

.import-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.file-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 10px;
}

.file-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.confirm-import-btn {
  padding: 8px 16px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.confirm-import-btn:hover {
  background: #45a049;
}

.warning-box {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #fff3e0;
  border-radius: 12px;
  border-left: 4px solid #ff9800;
}

.warning-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.warning-content {
  flex: 1;
}

.warning-title {
  font-size: 14px;
  font-weight: 600;
  color: #e65100;
  margin-bottom: 4px;
}

.warning-text {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
}

/* 提示消息 */
.toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 14px 24px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  z-index: 2000;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.toast.success {
  background: #4caf50;
  color: white;
}

.toast.error {
  background: #f44336;
  color: white;
}

.toast.warning {
  background: #ff9800;
  color: white;
}

.toast-icon {
  font-size: 18px;
}

.toast-message {
  font-size: 14px;
  font-weight: 500;
}

/* 响应式 */
@media (max-width: 640px) {
  .container {
    padding: 16px;
    padding-bottom: 80px;
  }
  
  .title {
    font-size: 24px;
  }
  
  .stats {
    padding: 16px;
  }
  
  .stat-number {
    font-size: 24px;
  }
  
  .filter-box {
    flex-direction: column;
  }
  
  .add-button {
    bottom: 20px;
    right: 20px;
    width: 56px;
    height: 56px;
  }
  
  .modal-content {
    width: 95%;
    margin: 20px;
  }
  
  .modal-header {
    padding: 20px;
  }
  
  .modal-body {
    padding: 20px;
  }
}
</style>
