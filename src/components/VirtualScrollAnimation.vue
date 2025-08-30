<template>
  <div class="virtual-scroll-animation">
    <el-card>
      <template #header>
        <div class="header">
          <h2>🎬 动态虚拟滚动原理动画演示</h2>
          <el-space>
            <el-button @click="startAnimation" type="primary" :disabled="isAnimating">
              <el-icon><VideoPlay /></el-icon>
              开始演示
            </el-button>
            <el-button @click="pauseAnimation" :disabled="!isAnimating">
              <el-icon><VideoPause /></el-icon>
              暂停
            </el-button>
            <el-button @click="resetAnimation">
              <el-icon><RefreshRight /></el-icon>
              重置
            </el-button>
          </el-space>
        </div>
      </template>
      
      <el-row :gutter="20">
        <!-- 左侧：虚拟滚动可视化 -->
        <el-col :span="14">
          <div class="visualization-container">
            <h3>📊 虚拟滚动可视化</h3>
            
            <!-- 步骤指示器 -->
            <el-steps :active="currentStep" align-center class="steps">
              <el-step title="初始化" description="预估高度" />
              <el-step title="渲染" description="DOM创建" />
              <el-step title="测量" description="获取真实高度" />
              <el-step title="更新" description="重新计算偏移" />
              <el-step title="滚动" description="动态更新可见区域" />
            </el-steps>
            
            <!-- 虚拟滚动容器模拟 -->
            <div class="virtual-container" ref="containerRef">
              <div class="container-label">
                <span>容器高度: {{ containerHeight }}px</span>
                <span>总数据: {{ totalItems }}条</span>
              </div>
              
              <!-- 滚动条模拟 -->
              <div class="scroll-track">
                <div 
                  class="scroll-thumb" 
                  :style="{ 
                    height: scrollThumbHeight + 'px',
                    top: scrollThumbTop + 'px'
                  }"
                />
              </div>
              
              <!-- 可视区域 -->
              <div class="viewport" :style="{ height: containerHeight + 'px' }">
                <div class="viewport-label">
                  可视区域 ({{ visibleStartIndex }} - {{ visibleEndIndex }})
                </div>
                
                <!-- 虚拟项目 -->
                <div class="virtual-content" :style="{ transform: `translateY(${-currentScrollTop}px)` }">
                  <div
                    v-for="(item, index) in animatedItems"
                    :key="index"
                    class="virtual-item"
                    :class="{
                      'visible': item.isVisible,
                      'rendered': item.isRendered,
                      'measured': item.isMeasured,
                      'animating': item.isAnimating
                    }"
                    :style="{
                      height: item.currentHeight + 'px',
                      top: item.offset + 'px',
                      backgroundColor: item.color,
                      opacity: item.isVisible ? 1 : 0.3
                    }"
                  >
                    <div class="item-content">
                      <div class="item-index">#{{ index }}</div>
                      <div class="item-info">
                        <div>预估: {{ item.estimatedHeight }}px</div>
                        <div v-if="item.realHeight">真实: {{ item.realHeight }}px</div>
                        <div>偏移: {{ item.offset }}px</div>
                      </div>
                      <div class="item-status">
                        <el-tag v-if="item.isVisible" type="success" size="small">可见</el-tag>
                        <el-tag v-if="item.isRendered" type="primary" size="small">已渲染</el-tag>
                        <el-tag v-if="item.isMeasured" type="warning" size="small">已测量</el-tag>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- 缓冲区指示器 -->
                <div class="buffer-indicator top" v-if="showBuffers">
                  <span>上缓冲区</span>
                </div>
                <div class="buffer-indicator bottom" v-if="showBuffers">
                  <span>下缓冲区</span>
                </div>
              </div>
            </div>
          </div>
        </el-col>
        
        <!-- 右侧：实时数据和控制 -->
        <el-col :span="10">
          <div class="control-panel">
            <h3>🎛️ 控制面板</h3>
            
            <!-- 当前状态 -->
            <el-card shadow="hover" class="status-card">
              <template #header>
                <span>📊 当前状态</span>
              </template>
              <el-descriptions :column="1" border size="small">
                <el-descriptions-item label="当前步骤">
                  {{ stepNames[currentStep] }}
                </el-descriptions-item>
                <el-descriptions-item label="滚动位置">
                  {{ currentScrollTop }}px
                </el-descriptions-item>
                <el-descriptions-item label="可见项目">
                  {{ visibleStartIndex }} - {{ visibleEndIndex }}
                </el-descriptions-item>
                <el-descriptions-item label="渲染项目">
                  {{ renderedCount }}个
                </el-descriptions-item>
                <el-descriptions-item label="已测量项目">
                  {{ measuredCount }}个
                </el-descriptions-item>
                <el-descriptions-item label="总高度">
                  {{ totalHeight }}px
                </el-descriptions-item>
              </el-descriptions>
            </el-card>
            
            <!-- 动画控制 -->
            <el-card shadow="hover" class="control-card">
              <template #header>
                <span>⚙️ 动画设置</span>
              </template>
              <el-form label-width="80px" size="small">
                <el-form-item label="动画速度">
                  <el-slider 
                    v-model="animationSpeed" 
                    :min="0.5" 
                    :max="3" 
                    :step="0.1"
                    show-input
                    :input-size="'small'"
                  />
                </el-form-item>
                <el-form-item label="容器高度">
                  <el-input-number 
                    v-model="containerHeight" 
                    :min="200" 
                    :max="600" 
                    :step="50"
                    size="small"
                  />
                </el-form-item>
                <el-form-item label="缓冲区大小">
                  <el-input-number 
                    v-model="bufferSize" 
                    :min="1" 
                    :max="10" 
                    size="small"
                  />
                </el-form-item>
                <el-form-item label="显示缓冲区">
                  <el-switch v-model="showBuffers" />
                </el-form-item>
              </el-form>
            </el-card>
            
            <!-- 高度数据图表 -->
            <el-card shadow="hover" class="chart-card">
              <template #header>
                <span>📈 高度数据对比</span>
              </template>
              <div class="height-chart">
                <div class="chart-container">
                  <div 
                    v-for="(item, index) in animatedItems.slice(0, 15)" 
                    :key="index"
                    class="height-bar"
                    :style="{ 
                      height: Math.max(item.estimatedHeight / 3, 10) + 'px'
                    }"
                  >
                    <div 
                      class="estimated-bar"
                      :style="{ 
                        height: '100%',
                        backgroundColor: '#e6a23c',
                        opacity: 0.7
                      }"
                    />
                    <div 
                      v-if="item.realHeight"
                      class="real-bar"
                      :style="{ 
                        height: Math.max(item.realHeight / 3, 5) + 'px',
                        backgroundColor: '#67c23a',
                        position: 'absolute',
                        bottom: '0',
                        left: '0',
                        right: '0'
                      }"
                    />
                    <div class="bar-label">{{ index }}</div>
                  </div>
                </div>
                <div class="chart-legend">
                  <el-tag type="warning" size="small" effect="plain">预估高度</el-tag>
                  <el-tag type="success" size="small" effect="plain">真实高度</el-tag>
                </div>
              </div>
            </el-card>
            
            <!-- 算法解析 -->
            <el-card shadow="hover" class="algorithm-card">
              <template #header>
                <span>🧮 算法解析</span>
              </template>
              <div class="algorithm-content">
                <div v-if="currentStep === 0" class="step-explanation">
                  <h4>1️⃣ 初始化阶段</h4>
                  <el-code>itemHeights = Array(length).fill(estimatedHeight)</el-code>
                  <p>为所有项目分配预估高度</p>
                </div>
                
                <div v-if="currentStep === 1" class="step-explanation">
                  <h4>2️⃣ 渲染阶段</h4>
                  <el-code>:ref="el => setItemRef(el, index)"</el-code>
                  <p>只渲染可见区域的DOM元素</p>
                </div>
                
                <div v-if="currentStep === 2" class="step-explanation">
                  <h4>3️⃣ 测量阶段</h4>
                  <el-code>height = el.offsetHeight</el-code>
                  <p>获取DOM元素的真实渲染高度</p>
                </div>
                
                <div v-if="currentStep === 3" class="step-explanation">
                  <h4>4️⃣ 更新阶段</h4>
                  <el-code>offsets[i] = offsets[i-1] + heights[i-1]</el-code>
                  <p>重新计算所有项目的偏移量</p>
                </div>
                
                <div v-if="currentStep === 4" class="step-explanation">
                  <h4>5️⃣ 滚动阶段</h4>
                  <el-code>findIndexAtOffset(scrollTop)</el-code>
                  <p>使用二分查找定位可见项目</p>
                </div>
              </div>
            </el-card>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { VideoPlay, VideoPause, RefreshRight } from '@element-plus/icons-vue'

// 基础配置
const totalItems = 20
const estimatedHeight = 60
const containerHeight = ref(400)
const bufferSize = ref(3)
const showBuffers = ref(true)

// 动画控制
const isAnimating = ref(false)
const currentStep = ref(0)
const animationSpeed = ref(1)
const currentScrollTop = ref(0)

// 步骤名称
const stepNames = [
  '初始化预估高度',
  '渲染可见项目',
  '测量真实高度',
  '更新偏移量',
  '模拟滚动'
]

// 生成随机项目数据
const generateItemData = () => {
  return Array.from({ length: totalItems }, (_, index) => ({
    id: index,
    estimatedHeight: estimatedHeight,
    realHeight: Math.floor(Math.random() * 80) + 40, // 40-120px
    currentHeight: estimatedHeight,
    offset: index * estimatedHeight,
    color: `hsl(${(index * 25) % 360}, 60%, 90%)`,
    isVisible: false,
    isRendered: false,
    isMeasured: false,
    isAnimating: false
  }))
}

const animatedItems = ref(generateItemData())

// 计算可见区域
const visibleStartIndex = computed(() => {
  const index = Math.floor(currentScrollTop.value / estimatedHeight)
  return Math.max(0, index - bufferSize.value)
})

const visibleEndIndex = computed(() => {
  const index = Math.ceil((currentScrollTop.value + containerHeight.value) / estimatedHeight)
  return Math.min(totalItems - 1, index + bufferSize.value)
})

// 统计数据
const renderedCount = computed(() => 
  animatedItems.value.filter(item => item.isRendered).length
)

const measuredCount = computed(() => 
  animatedItems.value.filter(item => item.isMeasured).length
)

const totalHeight = computed(() => {
  return animatedItems.value.reduce((sum, item) => sum + item.currentHeight, 0)
})

// 滚动条计算
const scrollThumbHeight = computed(() => {
  const ratio = containerHeight.value / totalHeight.value
  return Math.max(ratio * containerHeight.value, 20)
})

const scrollThumbTop = computed(() => {
  const ratio = currentScrollTop.value / (totalHeight.value - containerHeight.value)
  return ratio * (containerHeight.value - scrollThumbHeight.value)
})

// 动画计时器
let animationTimer: number | null = null
let stepTimer: number | null = null

// 动画步骤
const animationSteps = [
  // 步骤0: 初始化
  () => {
    animatedItems.value.forEach((item, index) => {
      item.currentHeight = item.estimatedHeight
      item.offset = index * item.estimatedHeight
      item.isVisible = false
      item.isRendered = false
      item.isMeasured = false
      item.isAnimating = true
    })
  },
  
  // 步骤1: 渲染可见项目
  () => {
    animatedItems.value.forEach((item, index) => {
      if (index >= visibleStartIndex.value && index <= visibleEndIndex.value) {
        setTimeout(() => {
          item.isVisible = true
          item.isRendered = true
          item.isAnimating = true
        }, index * 100 / animationSpeed.value)
      }
    })
  },
  
  // 步骤2: 测量真实高度
  () => {
    animatedItems.value.forEach((item, index) => {
      if (item.isRendered) {
        setTimeout(() => {
          item.isMeasured = true
          item.currentHeight = item.realHeight
          item.isAnimating = true
        }, index * 150 / animationSpeed.value)
      }
    })
  },
  
  // 步骤3: 更新偏移量
  () => {
    let cumulativeOffset = 0
    animatedItems.value.forEach((item, index) => {
      setTimeout(() => {
        item.offset = cumulativeOffset
        cumulativeOffset += item.currentHeight
        item.isAnimating = true
      }, index * 80 / animationSpeed.value)
    })
  },
  
  // 步骤4: 模拟滚动
  () => {
    let scrollPosition = 0
    const maxScroll = Math.max(0, totalHeight.value - containerHeight.value)
    
    const scrollAnimation = () => {
      scrollPosition += 2 * animationSpeed.value
      currentScrollTop.value = Math.min(scrollPosition, maxScroll)
      
      // 更新可见状态
      animatedItems.value.forEach((item, index) => {
        const isInView = index >= visibleStartIndex.value && index <= visibleEndIndex.value
        item.isVisible = isInView
        item.isAnimating = isInView
      })
      
      if (scrollPosition < maxScroll && isAnimating.value) {
        requestAnimationFrame(scrollAnimation)
      }
    }
    
    scrollAnimation()
  }
]

// 开始动画
const startAnimation = () => {
  if (isAnimating.value) return
  
  isAnimating.value = true
  currentStep.value = 0
  
  const runStep = () => {
    if (currentStep.value < animationSteps.length && isAnimating.value) {
      animationSteps[currentStep.value]()
      
      stepTimer = window.setTimeout(() => {
        currentStep.value++
        runStep()
      }, 2000 / animationSpeed.value)
    } else {
      isAnimating.value = false
    }
  }
  
  runStep()
}

// 暂停动画
const pauseAnimation = () => {
  isAnimating.value = false
  if (stepTimer) {
    clearTimeout(stepTimer)
    stepTimer = null
  }
}

// 重置动画
const resetAnimation = () => {
  pauseAnimation()
  currentStep.value = 0
  currentScrollTop.value = 0
  animatedItems.value = generateItemData()
}

// 清理定时器
onUnmounted(() => {
  pauseAnimation()
})

onMounted(() => {
  // 自动开始演示
  setTimeout(() => {
    startAnimation()
  }, 1000)
})
</script>

<style scoped>
.virtual-scroll-animation {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h2 {
  margin: 0;
  color: #303133;
}

.steps {
  margin: 20px 0;
}

.visualization-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.virtual-container {
  position: relative;
  border: 2px solid #409eff;
  border-radius: 8px;
  background: #f9f9f9;
  margin-top: 20px;
}

.container-label {
  position: absolute;
  top: -30px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #606266;
}

.scroll-track {
  position: absolute;
  right: -25px;
  top: 0;
  width: 12px;
  height: 100%;
  background: #f0f0f0;
  border-radius: 6px;
}

.scroll-thumb {
  width: 100%;
  background: #c0c4cc;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.viewport {
  position: relative;
  overflow: hidden;
  background: white;
  border-radius: 6px;
}

.viewport-label {
  position: absolute;
  top: 5px;
  left: 10px;
  font-size: 12px;
  color: #409eff;
  font-weight: bold;
  z-index: 10;
}

.virtual-content {
  position: relative;
  transition: transform 0.3s ease;
}

.virtual-item {
  position: absolute;
  left: 0;
  right: 0;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin: 2px;
  padding: 8px;
  transition: all 0.5s ease;
  cursor: pointer;
}

.virtual-item.visible {
  border-color: #67c23a;
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.2);
}

.virtual-item.rendered {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.virtual-item.measured {
  border-color: #e6a23c;
  box-shadow: 0 2px 8px rgba(230, 162, 60, 0.2);
}

.virtual-item.animating {
  animation: pulse 1s ease-in-out;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

.item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.item-index {
  font-weight: bold;
  color: #303133;
  font-size: 14px;
}

.item-info {
  text-align: center;
  color: #606266;
}

.item-status {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buffer-indicator {
  position: absolute;
  left: 0;
  right: 0;
  height: 20px;
  background: rgba(64, 158, 255, 0.1);
  border: 1px dashed #409eff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #409eff;
}

.buffer-indicator.top {
  top: 0;
}

.buffer-indicator.bottom {
  bottom: 0;
}

.control-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.control-panel h3 {
  margin: 0;
  color: #303133;
}

.status-card, .control-card, .chart-card, .algorithm-card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.height-chart {
  padding: 16px;
}

.chart-container {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 80px;
  padding: 10px;
  background: #f9f9f9;
  border-radius: 4px;
  overflow-x: auto;
}

.height-bar {
  position: relative;
  min-width: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.bar-label {
  font-size: 10px;
  color: #606266;
  margin-top: 4px;
}

.chart-legend {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-top: 12px;
}

.algorithm-card {
  min-height: 200px;
}

.step-explanation h4 {
  margin: 0 0 12px 0;
  color: #409eff;
}

.step-explanation p {
  margin: 8px 0 0 0;
  color: #606266;
  font-size: 14px;
}

.el-code {
  background: #f1f2f6;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 12px;
  display: block;
  margin: 8px 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .virtual-scroll-animation {
    padding: 10px;
  }
  
  .control-panel {
    margin-top: 20px;
  }
}

/* 滚动条样式 */
.chart-container::-webkit-scrollbar {
  height: 6px;
}

.chart-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.chart-container::-webkit-scrollbar-thumb {
  background: #c0c4cc;
  border-radius: 3px;
}
</style>
