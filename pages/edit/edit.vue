<template>
  <div class="container">
    <!-- 头部导航 -->
    <div class="header">
      <button class="back-button" @click="goBack">← 返回</button>
      <h1 class="page-title">编辑房屋</h1>
      <div class="header-spacer"></div>
    </div>

    <!-- 表单卡片 -->
    <div class="form-card">
      <!-- 基本信息 -->
      <div class="form-section">
        <div class="section-header">
          <span class="section-icon">🏠</span>
          <h2 class="section-title">基本信息</h2>
        </div>

        <!-- 出租类型 -->
        <div class="form-group">
          <label class="form-label">出租类型 <span class="required">*</span></label>
          <div class="type-selector">
            <button 
              v-for="option in rentalTypeOptions" 
              :key="option.value"
              class="type-btn"
              :class="{ active: form.rentalType === option.value }"
              @click="form.rentalType = option.value; handleRentalTypeChange()"
            >
              {{ option.label }}
            </button>
          </div>
        </div>

        <!-- 小区名称 -->
        <div class="form-group">
          <label class="form-label">小区名称 <span class="required">*</span></label>
          <div class="input-wrapper">
            <span class="input-icon">🏢</span>
            <input 
              type="text" 
              v-model="form.communityName" 
              placeholder="请输入小区名称"
              class="form-input"
            />
          </div>
        </div>

        <!-- 楼栋号和门牌号 -->
        <div class="form-row">
          <div class="form-group half">
            <label class="form-label">楼栋号 <span class="required">*</span></label>
            <div class="input-wrapper">
              <span class="input-icon">🏗️</span>
              <input 
                type="text" 
                v-model="form.buildingNumber" 
                placeholder="如：A栋"
                class="form-input"
              />
            </div>
          </div>
          <div class="form-group half">
            <label class="form-label">门牌号 <span class="required">*</span></label>
            <div class="input-wrapper">
              <span class="input-icon">🚪</span>
              <input 
                type="text" 
                v-model="form.unitNumber" 
                placeholder="如：101"
                class="form-input"
              />
            </div>
          </div>
        </div>

        <!-- 备注 -->
        <div class="form-group">
          <label class="form-label">备注</label>
          <textarea 
            v-model="form.remark" 
            placeholder="请输入备注信息（可选）"
            class="form-textarea"
            rows="3"
          ></textarea>
        </div>
      </div>

      <!-- 出租状态 -->
      <div class="form-section">
        <div class="section-header">
          <span class="section-icon">📋</span>
          <h2 class="section-title">出租状态</h2>
        </div>

        <div class="form-group">
          <label class="form-label">当前状态 <span class="required">*</span></label>
          <div class="status-selector">
            <button 
              v-for="option in rentalStatusOptions" 
              :key="option.value"
              class="status-btn"
              :class="{ 
                active: form.rentalStatus === option.value,
                rented: option.value === 1,
                available: option.value === 2
              }"
              @click="form.rentalStatus = option.value; handleRentalStatusChange()"
            >
              <span class="status-dot" :class="option.value === 1 ? 'dot-rented' : 'dot-available'"></span>
              {{ option.label }}
            </button>
          </div>
        </div>

        <!-- 出租信息（已出租时显示） -->
        <div v-if="form.rentalStatus === 1" class="rental-info-section">
          <div class="form-row">
            <div class="form-group half">
              <label class="form-label">开始日期 <span class="required">*</span></label>
              <div class="input-wrapper">
                <input 
                  type="date" 
                  v-model="form.rentalInfo.startDate"
                  class="form-input"
                />
              </div>
            </div>
            <div class="form-group half">
              <label class="form-label">结束日期 <span class="required">*</span></label>
              <div class="input-wrapper">
                <input 
                  type="date" 
                  v-model="form.rentalInfo.endDate"
                  class="form-input"
                />
              </div>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">月租金 <span class="required">*</span></label>
            <div class="input-wrapper">
              <span class="input-icon currency">¥</span>
              <input 
                type="number" 
                v-model="form.rentalInfo.rent" 
                placeholder="请输入月租金"
                class="form-input with-currency"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 房间信息（合租时显示） -->
      <div v-if="form.rentalType === 2" class="form-section">
        <div class="section-header">
          <span class="section-icon">🛏️</span>
          <h2 class="section-title">房间信息</h2>
          <span class="room-counter">{{ form.rooms.length }} 间</span>
        </div>

        <div class="rooms-list">
          <div v-for="(room, index) in form.rooms" :key="room.id" class="room-card">
            <div class="room-card-header">
              <div class="room-title">
                <span class="room-number-badge">{{ index + 1 }}</span>
                <span class="room-label">房间 {{ room.roomNumber || '未命名' }}</span>
              </div>
              <button class="delete-room-btn" @click="deleteRoom(index)">
                <span>🗑️</span>
              </button>
            </div>

            <div class="room-form">
              <div class="form-row">
                <div class="form-group half">
                  <label class="form-label">房间号 <span class="required">*</span></label>
                  <input 
                    type="text" 
                    v-model="room.roomNumber" 
                    placeholder="如：主卧"
                    class="form-input"
                  />
                </div>
                <div class="form-group half">
                  <label class="form-label">是否带卫生间</label>
                  <div class="toggle-wrapper">
                    <label class="toggle">
                      <input type="checkbox" v-model="room.hasBathroom" />
                      <span class="toggle-slider"></span>
                    </label>
                    <span class="toggle-label">{{ room.hasBathroom ? '有' : '无' }}</span>
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">备注</label>
                <input 
                  type="text" 
                  v-model="room.remark" 
                  placeholder="房间备注（可选）"
                  class="form-input"
                />
              </div>

              <div class="form-group">
                <label class="form-label">出租状态 <span class="required">*</span></label>
                <div class="status-selector small">
                  <button 
                    v-for="option in rentalStatusOptions" 
                    :key="option.value"
                    class="status-btn"
                    :class="{ 
                      active: room.rentalStatus === option.value,
                      rented: option.value === 1,
                      available: option.value === 2
                    }"
                    @click="room.rentalStatus = option.value; handleRoomStatusChange(index)"
                  >
                    <span class="status-dot" :class="option.value === 1 ? 'dot-rented' : 'dot-available'"></span>
                    {{ option.label }}
                  </button>
                </div>
              </div>

              <!-- 房间出租信息 -->
              <div v-if="room.rentalStatus === 1 && room.rentalInfo" class="room-rental-info">
                <div class="form-row">
                  <div class="form-group half">
                    <label class="form-label">开始日期 <span class="required">*</span></label>
                    <input 
                      type="date" 
                      v-model="room.rentalInfo.startDate"
                      class="form-input"
                    />
                  </div>
                  <div class="form-group half">
                    <label class="form-label">结束日期 <span class="required">*</span></label>
                    <input 
                      type="date" 
                      v-model="room.rentalInfo.endDate"
                      class="form-input"
                    />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">月租金 <span class="required">*</span></label>
                  <div class="input-wrapper">
                    <span class="input-icon currency">¥</span>
                    <input 
                      type="number" 
                      v-model="room.rentalInfo.rent" 
                      placeholder="请输入月租金"
                      class="form-input with-currency"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button class="add-room-btn" @click="addRoom">
          <span class="add-icon">+</span>
          <span>添加房间</span>
        </button>
      </div>
    </div>

    <!-- 底部保存按钮 -->
    <div class="footer-actions">
      <button class="cancel-btn" @click="goBack">取消</button>
      <button class="save-btn" @click="updateHouse">
        <span>💾</span>
        <span>保存修改</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { storage } from '../../utils/storage.js'
import { v4 as uuidv4 } from 'uuid'

const router = useRouter()
const route = useRoute()
const houseId = route.query.id

const form = ref({
  rentalType: 1,
  communityName: '',
  buildingNumber: '',
  unitNumber: '',
  remark: '',
  rentalStatus: 2,
  rentalInfo: {
    startDate: '',
    endDate: '',
    rent: ''
  },
  rooms: []
})

const rentalStatusOptions = [
  { value: 1, label: '已出租' },
  { value: 2, label: '未出租' }
]

const rentalTypeOptions = [
  { value: 1, label: '整租' },
  { value: 2, label: '合租' }
]

// 加载房屋数据
const loadHouse = () => {
  const data = storage.get('houses', { houses: [], version: '1.0', lastModified: new Date().toISOString() })
  const foundHouse = data.houses.find(h => h.id === houseId)
  if (foundHouse) {
    // 确保每个房间的 rentalInfo 都被正确初始化
    const rooms = (foundHouse.rooms || []).map(room => ({
      ...room,
      rentalInfo: room.rentalInfo || {
        startDate: '',
        endDate: '',
        rent: ''
      }
    }))
    
    form.value = {
      ...foundHouse,
      rentalInfo: foundHouse.rentalInfo || {
        startDate: '',
        endDate: '',
        rent: ''
      },
      rooms: rooms
    }
  } else {
    // 房屋不存在，返回列表页
    router.push('/pages/index/index')
  }
}

// 处理出租类型变化
const handleRentalTypeChange = () => {
  if (form.value.rentalType === 1) {
    form.value.rooms = []
  }
}

// 处理出租状态变化
const handleRentalStatusChange = () => {
  if (form.value.rentalStatus === 2) {
    form.value.rentalInfo = {
      startDate: '',
      endDate: '',
      rent: ''
    }
  }
}

// 处理房间状态变化
const handleRoomStatusChange = (index) => {
  const room = form.value.rooms[index]
  if (room.rentalStatus === 1) {
    // 切换到已出租，确保 rentalInfo 存在
    if (!room.rentalInfo) {
      room.rentalInfo = {
        startDate: '',
        endDate: '',
        rent: ''
      }
    }
  } else if (room.rentalStatus === 2) {
    // 切换到未出租，清空 rentalInfo
    room.rentalInfo = {
      startDate: '',
      endDate: '',
      rent: ''
    }
  }
}

// 添加房间
const addRoom = () => {
  form.value.rooms.push({
    id: uuidv4(),
    roomNumber: '',
    hasBathroom: false,
    remark: '',
    rentalStatus: 2,
    rentalInfo: {
      startDate: '',
      endDate: '',
      rent: ''
    }
  })
}

// 删除房间
const deleteRoom = (index) => {
  form.value.rooms.splice(index, 1)
}

// 返回
const goBack = () => {
  router.push(`/pages/house/house?id=${houseId}`)
}

// 更新房屋信息
const updateHouse = () => {
  // 验证必填字段
  if (!form.value.communityName || !form.value.buildingNumber || !form.value.unitNumber) {
    alert('请填写基本信息')
    return
  }

  // 验证出租信息
  if (form.value.rentalStatus === 1) {
    if (!form.value.rentalInfo.startDate || !form.value.rentalInfo.endDate || !form.value.rentalInfo.rent) {
      alert('请填写出租信息')
      return
    }
  }

  // 验证房间信息
  if (form.value.rentalType === 2) {
    if (form.value.rooms.length === 0) {
      alert('请添加房间')
      return
    }
    for (const room of form.value.rooms) {
      if (!room.roomNumber) {
        alert('请填写房间号')
        return
      }
      if (room.rentalStatus === 1) {
        if (!room.rentalInfo.startDate || !room.rentalInfo.endDate || !room.rentalInfo.rent) {
          alert('请填写房间出租信息')
          return
        }
      }
    }
  }

  // 构建房屋数据
  const houseData = {
    id: houseId,
    ...form.value,
    rentalInfo: form.value.rentalStatus === 1 ? form.value.rentalInfo : null
  }

  // 处理房间数据
  if (form.value.rentalType === 2) {
    houseData.rooms = form.value.rooms.map(room => ({
      ...room,
      rentalInfo: room.rentalStatus === 1 ? room.rentalInfo : null
    }))
  }

  // 保存到本地存储
  const data = storage.get('houses', { houses: [], version: '1.0', lastModified: new Date().toISOString() })
  const index = data.houses.findIndex(h => h.id === houseId)
  if (index !== -1) {
    data.houses[index] = houseData
    data.lastModified = new Date().toISOString()
    storage.set('houses', data)
    alert('更新成功')
    // 返回详情页
    router.push(`/pages/house/house?id=${houseId}`)
  } else {
    alert('房屋不存在')
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadHouse()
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
  padding-bottom: 120px;
}

/* 头部导航 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.back-button {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 10px 20px;
  border-radius: 25px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.page-title {
  color: white;
  font-size: 24px;
  font-weight: bold;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.header-spacer {
  width: 80px;
}

/* 表单卡片 */
.form-card {
  background: white;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.form-section {
  margin-bottom: 32px;
}

.form-section:last-child {
  margin-bottom: 0;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f0f0f0;
}

.section-icon {
  font-size: 24px;
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  flex: 1;
}

.room-counter {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

/* 表单组 */
.form-group {
  margin-bottom: 20px;
}

.form-group.half {
  flex: 1;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.required {
  color: #e74c3c;
}

/* 输入框 */
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 16px;
  font-size: 18px;
  z-index: 1;
}

.input-icon.currency {
  font-size: 16px;
  font-weight: bold;
  color: #667eea;
}

.form-input {
  width: 100%;
  padding: 14px 16px 14px 48px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 15px;
  transition: all 0.3s ease;
  outline: none;
}

.form-input.with-currency {
  padding-left: 40px;
}

.form-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-textarea {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 15px;
  font-family: inherit;
  resize: vertical;
  min-height: 80px;
  transition: all 0.3s ease;
  outline: none;
}

.form-textarea:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

/* 类型选择器 */
.type-selector {
  display: flex;
  gap: 12px;
}

.type-btn {
  flex: 1;
  padding: 14px 24px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  background: white;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.type-btn:hover {
  border-color: #667eea;
}

.type-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
  color: white;
}

/* 状态选择器 */
.status-selector {
  display: flex;
  gap: 12px;
}

.status-selector.small {
  gap: 8px;
}

.status-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 24px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  background: white;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.status-selector.small .status-btn {
  padding: 10px 16px;
  font-size: 13px;
}

.status-btn:hover {
  border-color: #667eea;
}

.status-btn.active {
  border-color: transparent;
  color: white;
}

.status-btn.active.rented {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
}

.status-btn.active.available {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.dot-rented {
  background: #4caf50;
}

.dot-available {
  background: #ff9800;
}

/* 出租信息区域 */
.rental-info-section {
  background: linear-gradient(135deg, #667eea08 0%, #764ba208 100%);
  padding: 20px;
  border-radius: 16px;
  border: 2px solid #667eea20;
  margin-top: 16px;
}

/* 房间列表 */
.rooms-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.room-card {
  background: #f8f9fa;
  border-radius: 16px;
  padding: 20px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.room-card:hover {
  border-color: #667eea30;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.room-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.room-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.room-number-badge {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: bold;
}

.room-label {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.delete-room-btn {
  background: rgba(231, 76, 60, 0.1);
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.delete-room-btn:hover {
  background: rgba(231, 76, 60, 0.2);
}

/* 开关 */
.toggle-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toggle {
  position: relative;
  width: 50px;
  height: 28px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.3s;
  border-radius: 28px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 22px;
  width: 22px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.toggle input:checked + .toggle-slider {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.toggle input:checked + .toggle-slider:before {
  transform: translateX(22px);
}

.toggle-label {
  font-size: 14px;
  color: #666;
}

/* 房间出租信息 */
.room-rental-info {
  background: white;
  padding: 16px;
  border-radius: 12px;
  margin-top: 16px;
}

/* 添加房间按钮 */
.add-room-btn {
  width: 100%;
  padding: 16px;
  border: 2px dashed #667eea;
  border-radius: 12px;
  background: rgba(102, 126, 234, 0.05);
  color: #667eea;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  margin-top: 16px;
}

.add-room-btn:hover {
  background: rgba(102, 126, 234, 0.1);
  border-style: solid;
}

.add-icon {
  font-size: 20px;
  font-weight: 300;
}

/* 底部操作 */
.footer-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  padding: 16px 20px;
  display: flex;
  gap: 12px;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
}

.cancel-btn {
  flex: 1;
  padding: 14px 24px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  background: white;
  color: #666;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  border-color: #667eea;
  color: #667eea;
}

.save-btn {
  flex: 2;
  padding: 14px 24px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.save-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

/* 响应式 */
@media (max-width: 640px) {
  .container {
    padding: 16px;
    padding-bottom: 100px;
  }
  
  .form-card {
    padding: 20px;
  }
  
  .form-row {
    flex-direction: column;
    gap: 0;
  }
  
  .type-selector,
  .status-selector {
    flex-direction: column;
  }
  
  .header {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
  
  .header-spacer {
    display: none;
  }
}
</style>