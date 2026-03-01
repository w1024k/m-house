<template>
  <div class="container">
    <!-- 头部导航 -->
    <div class="header">
      <button class="back-button" @click="goBack">← 返回</button>
      <h1 class="page-title">房屋详情</h1>
      <div class="header-actions">
        <button class="action-btn edit" @click="navigateToEdit">编辑</button>
        <button class="action-btn delete" @click="handleDelete">删除</button>
      </div>
    </div>

    <!-- 房屋卡片 -->
    <div class="house-card">
      <div class="card-header">
        <div class="house-title">
          <h2 class="community-name">{{ house.communityName }}</h2>
          <p class="house-address">{{ house.buildingNumber }} {{ house.unitNumber }}</p>
        </div>
        <div class="badges">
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

      <div v-if="house.remark" class="remark-section">
        <div class="section-label">💬 备注</div>
        <div class="remark-content">{{ house.remark }}</div>
      </div>

      <!-- 整租出租信息 -->
      <div v-if="house.rentalStatus === 1 && house.rentalInfo" class="rental-section">
        <div class="section-label">💰 出租信息</div>
        <div class="rental-grid">
          <div class="rental-item">
            <span class="rental-label">月租金</span>
            <span class="rental-value highlight">¥{{ house.rentalInfo.rent }}</span>
          </div>
          <div class="rental-item">
            <span class="rental-label">开始日期</span>
            <span class="rental-value">{{ house.rentalInfo.startDate }}</span>
          </div>
          <div class="rental-item">
            <span class="rental-label">结束日期</span>
            <span class="rental-value">{{ house.rentalInfo.endDate }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 房间信息（合租） -->
    <div v-if="house.rentalType === 2 && house.rooms?.length > 0" class="rooms-section">
      <div class="section-header">
        <h3 class="section-title">🏠 房间信息</h3>
        <span class="room-count">共 {{ house.rooms.length }} 间</span>
      </div>
      
      <div class="rooms-list">
        <div 
          v-for="room in house.rooms" 
          :key="room.id" 
          class="room-card"
          :class="{ 'room-rented': room.rentalStatus === 1 }"
        >
          <div class="room-header">
            <div class="room-info-main">
              <span class="room-number">房间 {{ room.roomNumber }}</span>
              <span 
                class="room-status-badge"
                :class="room.rentalStatus === 1 ? 'status-rented' : 'status-available'"
              >
                {{ rentalStatusOptions[room.rentalStatus - 1]?.label || '未知' }}
              </span>
            </div>
            <div class="room-features">
              <span v-if="room.hasBathroom" class="feature">🚿 独卫</span>
            </div>
          </div>

          <div v-if="room.remark" class="room-remark">
            {{ room.remark }}
          </div>

          <!-- 房间出租信息 -->
          <div v-if="room.rentalStatus === 1 && room.rentalInfo" class="room-rental">
            <div class="rental-detail">
              <span class="detail-label">月租金</span>
              <span class="detail-value">¥{{ room.rentalInfo.rent }}</span>
            </div>
            <div class="rental-dates">
              <span>{{ room.rentalInfo.startDate }} 至 {{ room.rentalInfo.endDate }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据统计 -->
    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-box">
          <span class="stat-value">{{ totalRooms }}</span>
          <span class="stat-label">总房间</span>
        </div>
        <div class="stat-box">
          <span class="stat-value">{{ rentedRooms }}</span>
          <span class="stat-label">已出租</span>
        </div>
        <div class="stat-box">
          <span class="stat-value">{{ availableRooms }}</span>
          <span class="stat-label">未出租</span>
        </div>
        <div class="stat-box">
          <span class="stat-value">¥{{ totalRent }}</span>
          <span class="stat-label">月租金合计</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { storage } from '../../utils/storage.js'

const router = useRouter()
const route = useRoute()
const house = ref({})
const houseId = route.query.id

const rentalStatusOptions = [
  { value: 1, label: '已出租' },
  { value: 2, label: '未出租' }
]

const rentalTypeOptions = [
  { value: 1, label: '整租' },
  { value: 2, label: '合租' }
]

// 计算总房间数
const totalRooms = computed(() => {
  if (house.value.rentalType === 1) return 1
  return house.value.rooms?.length || 0
})

// 计算已出租房间数
const rentedRooms = computed(() => {
  if (house.value.rentalType === 1) {
    return house.value.rentalStatus === 1 ? 1 : 0
  }
  return house.value.rooms?.filter(r => r.rentalStatus === 1).length || 0
})

// 计算未出租房间数
const availableRooms = computed(() => {
  return totalRooms.value - rentedRooms.value
})

// 计算总租金
const totalRent = computed(() => {
  let total = 0
  if (house.value.rentalType === 1) {
    if (house.value.rentalStatus === 1 && house.value.rentalInfo) {
      total = parseInt(house.value.rentalInfo.rent) || 0
    }
  } else {
    house.value.rooms?.forEach(room => {
      if (room.rentalStatus === 1 && room.rentalInfo) {
        total += parseInt(room.rentalInfo.rent) || 0
      }
    })
  }
  return total
})

// 加载房屋数据
const loadHouse = () => {
  const data = storage.get('houses', { houses: [], version: '1.0', lastModified: new Date().toISOString() })
  const foundHouse = data.houses.find(h => h.id === houseId)
  if (foundHouse) {
    house.value = foundHouse
  } else {
    router.push('/pages/index/index')
  }
}

// 返回上一页
const goBack = () => {
  router.push('/pages/index/index')
}

// 跳转到编辑页面
const navigateToEdit = () => {
  router.push(`/pages/edit/edit?id=${houseId}`)
}

// 处理删除
const handleDelete = () => {
  if (confirm('确定要删除这个房屋信息吗？')) {
    const data = storage.get('houses', { houses: [], version: '1.0', lastModified: new Date().toISOString() })
    data.houses = data.houses.filter(h => h.id !== houseId)
    data.lastModified = new Date().toISOString()
    storage.set('houses', data)
    alert('删除成功')
    router.push('/pages/index/index')
  }
}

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
  padding-bottom: 40px;
}

/* 头部导航 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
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

.header-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  padding: 10px 24px;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.action-btn.edit {
  background: white;
  color: #667eea;
}

.action-btn.edit:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(255, 255, 255, 0.3);
}

.action-btn.delete {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.action-btn.delete:hover {
  background: rgba(255, 107, 107, 0.8);
}

/* 房屋卡片 */
.house-card {
  background: white;
  border-radius: 20px;
  padding: 28px;
  margin-bottom: 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 2px solid #f0f0f0;
}

.community-name {
  font-size: 26px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.house-address {
  font-size: 16px;
  color: #666;
}

.badges {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.badge {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}

.badge-rented {
  background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
  color: #2e7d32;
}

.badge-available {
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  color: #ef6c00;
}

.badge-type {
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #1565c0;
}

/* 备注部分 */
.remark-section {
  margin-bottom: 24px;
}

.section-label {
  font-size: 14px;
  font-weight: 600;
  color: #667eea;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.remark-content {
  background: #f8f9fa;
  padding: 16px 20px;
  border-radius: 12px;
  font-size: 15px;
  color: #555;
  line-height: 1.6;
}

/* 出租信息 */
.rental-section {
  background: linear-gradient(135deg, #667eea08 0%, #764ba208 100%);
  padding: 24px;
  border-radius: 16px;
  border: 2px solid #667eea20;
}

.rental-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
}

.rental-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.rental-label {
  font-size: 13px;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.rental-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.rental-value.highlight {
  font-size: 28px;
  color: #667eea;
}

/* 房间部分 */
.rooms-section {
  background: white;
  border-radius: 20px;
  padding: 28px;
  margin-bottom: 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.room-count {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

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
  transform: translateX(4px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.room-card.room-rented {
  background: linear-gradient(135deg, #e8f5e9 0%, #f1f8e9 100%);
  border-color: #a5d6a7;
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.room-info-main {
  display: flex;
  align-items: center;
  gap: 12px;
}

.room-number {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.room-status-badge {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status-rented {
  background: #4caf50;
  color: white;
}

.status-available {
  background: #ff9800;
  color: white;
}

.room-features {
  display: flex;
  gap: 8px;
}

.feature {
  background: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  color: #667eea;
  border: 1px solid #e0e0e0;
}

.room-remark {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  padding: 10px 14px;
  background: white;
  border-radius: 10px;
}

.room-rental {
  background: white;
  padding: 16px;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rental-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  color: #666;
}

.detail-value {
  font-size: 24px;
  font-weight: bold;
  color: #667eea;
}

.rental-dates {
  font-size: 13px;
  color: #666;
}

/* 统计部分 */
.stats-section {
  background: white;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 20px;
}

.stat-box {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 16px;
  border: 2px solid #f0f0f0;
  transition: all 0.3s ease;
}

.stat-box:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: #667eea30;
}

.stat-value {
  display: block;
  font-size: 32px;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 13px;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* 响应式 */
@media (max-width: 640px) {
  .container {
    padding: 16px;
  }
  
  .header {
    flex-direction: column;
    text-align: center;
  }
  
  .card-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .badges {
    flex-direction: row;
    width: 100%;
  }
  
  .badge {
    flex: 1;
  }
  
  .rental-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>