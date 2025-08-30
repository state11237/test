<template>
  <div class="virtual-scroll-demo">
    <el-container>
      <el-header class="header">
        <h1>虚拟滚动示例</h1>
        <div class="header-controls">
          <el-input-number
            v-model="itemCount"
            :min="1000"
            :max="100000"
            :step="1000"
            controls-position="right"
            style="width: 150px; margin-right: 12px"
          />
          <el-button type="primary" @click="regenerateData" :loading="loading">
            <el-icon><Refresh /></el-icon>
            重新生成数据
          </el-button>
        </div>
      </el-header>
      
      <el-main class="main-content">
        <el-tabs v-model="activeTab" type="border-card">
          <el-tab-pane label="基础虚拟滚动" name="basic">
            <el-row :gutter="24">
              <el-col :span="16">
                <el-card>
                  <template #header>
                    <div class="card-header">
                      <span>用户列表 ({{ items.length }} 条记录)</span>
                      <el-tag type="info">虚拟滚动</el-tag>
                    </div>
                  </template>
                  
                  <div v-loading="loading" class="virtual-scroll-wrapper">
                    <VirtualScroll
                      v-if="!loading && items.length > 0"
                      :items="items"
                      :item-height="72"
                      :container-height="500"
                      :buffer-size="5"
                    >
                      <template #default="{ item, index }">
                        <ListItem :item="item" :index="index" />
                      </template>
                    </VirtualScroll>
                  </div>
                </el-card>
              </el-col>
              
              <el-col :span="8">
                <el-card>
                  <template #header>
                    <span>虚拟滚动原理说明</span>
                  </template>
                  
                  <div class="principle-content">
                    <el-steps direction="vertical" :active="4">
                      <el-step title="数据准备" description="准备大量数据（如10,000条记录）" />
                      <el-step title="可视区域计算" description="计算容器可见区域能显示多少项" />
                      <el-step title="渲染优化" description="只渲染可见区域内的DOM元素" />
                      <el-step title="滚动同步" description="监听滚动事件，动态更新可见项" />
                    </el-steps>
                    
                    <el-divider />
                    
                    <div class="stats">
                      <h4>性能对比</h4>
                      <el-descriptions :column="1" size="small" border>
                        <el-descriptions-item label="总数据量">
                          {{ items.length }} 条
                        </el-descriptions-item>
                        <el-descriptions-item label="DOM元素数量">
                          约 15-20 个 (固定)
                        </el-descriptions-item>
                        <el-descriptions-item label="内存使用">
                          显著降低
                        </el-descriptions-item>
                        <el-descriptions-item label="滚动性能">
                          流畅60fps
                        </el-descriptions-item>
                      </el-descriptions>
                    </div>
                    
                    <el-divider />
                    
                    <div class="tips">
                      <h4>核心概念</h4>
                      <el-tag effect="plain" type="success" style="margin: 4px;">可视区域</el-tag>
                      <el-tag effect="plain" type="warning" style="margin: 4px;">缓冲区</el-tag>
                      <el-tag effect="plain" type="info" style="margin: 4px;">偏移量</el-tag>
                      <el-tag effect="plain" type="danger" style="margin: 4px;">动态高度</el-tag>
                    </div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </el-tab-pane>
          
          <el-tab-pane label="高级特性" name="advanced">
            <AdvancedVirtualScroll />
          </el-tab-pane>
        </el-tabs>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import VirtualScroll from '../components/VirtualScroll.vue'
import ListItem from '../components/ListItem.vue'
import AdvancedVirtualScroll from '../components/AdvancedVirtualScroll.vue'

interface ItemData {
  id: number
  name: string
  email: string
  avatar: string
  status: 'active' | 'inactive'
}

const items = ref<ItemData[]>([])
const loading = ref(false)
const itemCount = ref(10000)
const activeTab = ref('basic')

// 生成随机数据
const generateItems = (count: number): ItemData[] => {
  const names = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十']
  const domains = ['gmail.com', '163.com', 'qq.com', 'hotmail.com']
  
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `${names[index % names.length]} ${index + 1}`,
    email: `user${index + 1}@${domains[index % domains.length]}`,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${index}`,
    status: Math.random() > 0.3 ? 'active' : 'inactive'
  }))
}

// 加载数据
const loadData = () => {
  loading.value = true
  setTimeout(() => {
    items.value = generateItems(itemCount.value)
    loading.value = false
  }, 1000)
}

// 重新生成数据
const regenerateData = () => {
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.virtual-scroll-demo {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header {
  background: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.header h1 {
  margin: 0;
  color: #303133;
  font-size: 24px;
}

.header-controls {
  display: flex;
  align-items: center;
}

.main-content {
  padding: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.virtual-scroll-wrapper {
  min-height: 500px;
}

.principle-content {
  font-size: 14px;
}

.stats h4,
.tips h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.tips {
  line-height: 1.8;
}
</style>
