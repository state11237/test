<template>
  <div class="advanced-virtual-scroll">
    <el-row :gutter="24">
      <!-- 左侧：基础虚拟滚动 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>基础虚拟滚动</span>
              <el-tag type="success">固定高度</el-tag>
            </div>
          </template>
          
          <div class="scroll-container">
            <VirtualScroll
              :items="basicItems"
              :item-height="60"
              :container-height="400"
              :buffer-size="3"
            >
              <template #default="{ item, index }">
                <div class="basic-item">
                  <div class="item-index">#{{ index + 1 }}</div>
                  <div class="item-content">
                    <div class="item-title">{{ item.title }}</div>
                    <div class="item-description">{{ item.description }}</div>
                  </div>
                </div>
              </template>
            </VirtualScroll>
          </div>
        </el-card>
      </el-col>
      
      <!-- 右侧：高级虚拟滚动 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>高级虚拟滚动</span>
              <el-tag type="warning">动态高度</el-tag>
            </div>
          </template>
          
          <div class="scroll-container">
            <DynamicVirtualScroll
              :items="dynamicItems"
              :container-height="400"
              :estimated-height="80"
              :buffer-size="3"
            >
              <template #default="{ item }">
                <div class="dynamic-item" :class="{ 'expanded': item.expanded }">
                  <div class="item-header" @click="toggleExpand(item)">
                    <el-icon>
                      <component :is="item.expanded ? 'ArrowDown' : 'ArrowRight'" />
                    </el-icon>
                    <span class="item-title">{{ item.title }}</span>
                  </div>
                  <div v-if="item.expanded" class="item-body">
                    <p>{{ item.content }}</p>
                    <div class="item-tags">
                      <el-tag
                        v-for="(tag, tagIndex) in item.tags"
                        :key="tag"
                        :type="getTagType(tagIndex)"
                        :effect="tagIndex % 2 === 0 ? 'dark' : 'plain'"
                        size="small"
                        style="margin: 2px;"
                      >
                        {{ tag }}
                      </el-tag>
                    </div>
                    <div class="item-meta">
                      <el-text type="info" size="small">
                        <el-icon><Clock /></el-icon>
                        创建时间: {{ formatDate(new Date()) }}
                      </el-text>
                      <el-text type="success" size="small" style="margin-left: 16px;">
                        <el-icon><View /></el-icon>
                        阅读量: {{ Math.floor(Math.random() * 9999) + 100 }}
                      </el-text>
                    </div>
                  </div>
                </div>
              </template>
            </DynamicVirtualScroll>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 底部控制面板 -->
    <el-card style="margin-top: 24px;">
      <template #header>
        <span>控制面板与性能监控</span>
      </template>
      
      <el-row :gutter="16">
        <el-col :span="4">
          <el-statistic
            title="基础列表项数"
            :value="basicItems.length"
            suffix="条"
          />
        </el-col>
        <el-col :span="4">
          <el-statistic
            title="动态列表项数"
            :value="dynamicItems.length"
            suffix="条"
          />
        </el-col>
        <el-col :span="4">
          <el-statistic
            title="展开项数"
            :value="expandedCount"
            suffix="个"
          />
        </el-col>
        <el-col :span="4">
          <el-statistic
            title="渲染DOM数量"
            :value="15"
            suffix="个"
            class="green"
          />
        </el-col>
        <el-col :span="4">
          <el-statistic
            title="内存节省"
            :value="85"
            suffix="%"
            class="success"
          />
        </el-col>
        <el-col :span="4">
          <div style="padding-top: 20px;">
            <el-button @click="toggleAllExpand" type="primary" size="small">
              {{ allExpanded ? '全部收起' : '全部展开' }}
            </el-button>
          </div>
        </el-col>
      </el-row>
      
      <el-divider />
      
      <el-row :gutter="16">
        <el-col :span="12">
          <h4 style="margin: 0 0 12px 0; color: #303133;">高度差异说明</h4>
          <el-space wrap>
            <el-tag effect="plain" type="info">简短内容 (~60px)</el-tag>
            <el-tag effect="plain" type="success">中等内容 (~80px)</el-tag>
            <el-tag effect="plain" type="warning">详细内容 (~120px)</el-tag>
            <el-tag effect="plain" type="danger">超长内容 (160px+)</el-tag>
          </el-space>
        </el-col>
        <el-col :span="12">
          <h4 style="margin: 0 0 12px 0; color: #303133;">技术特点</h4>
          <el-space wrap>
            <el-tag size="small">动态高度计算</el-tag>
            <el-tag size="small" type="success">实时DOM更新</el-tag>
            <el-tag size="small" type="warning">缓冲区优化</el-tag>
            <el-tag size="small" type="danger">滚动同步</el-tag>
          </el-space>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import VirtualScroll from './VirtualScroll.vue'
import DynamicVirtualScroll from './DynamicVirtualScroll.vue'

interface BasicItem {
  id: number
  title: string
  description: string
}

interface DynamicItem {
  id: number
  title: string
  content: string
  tags: string[]
  expanded: boolean
}

const basicItems = ref<BasicItem[]>([])
const dynamicItems = ref<DynamicItem[]>([])

// 计算展开的项目数量
const expandedCount = computed(() => 
  dynamicItems.value.filter(item => item.expanded).length
)

// 检查是否全部展开
const allExpanded = computed(() => 
  dynamicItems.value.every(item => item.expanded)
)

// 生成基础数据
const generateBasicItems = (count: number): BasicItem[] => {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    title: `基础项目 ${index + 1}`,
    description: `这是第 ${index + 1} 个基础项目的描述信息`
  }))
}

// 生成动态高度数据
const generateDynamicItems = (count: number): DynamicItem[] => {
  const categories = [
    { name: '前端技术', color: '#409EFF' },
    { name: '后端开发', color: '#67C23A' },
    { name: '移动开发', color: '#E6A23C' },
    { name: '数据科学', color: '#F56C6C' },
    { name: '人工智能', color: '#909399' },
    { name: '云计算', color: '#8B5CF6' },
    { name: '区块链', color: '#10B981' },
    { name: '物联网', color: '#F59E0B' }
  ]
  
  const tags = ['Vue3', 'React18', 'Angular15', 'Node.js', 'Python', 'Java', 'Go', 'Rust', 'TypeScript', 'JavaScript', 'Docker', 'Kubernetes', 'AWS', 'Redis', 'MongoDB', 'PostgreSQL']
  
  const contentTemplates = [
    // 短内容 (收起状态约60px)
    `简洁的项目描述，包含核心功能点。`,
    `快速概览这个技术栈的主要特性和使用场景。`,
    
    // 中等内容 (收起状态约80px)
    `这是一个中等长度的项目介绍。包含了项目的背景、目标和主要技术栈。通过这个项目可以学习到现代Web开发的最佳实践。`,
    `详细介绍了技术实现方案，包括架构设计、性能优化和用户体验提升。项目采用了最新的技术栈，具有良好的可扩展性。`,
    
    // 长内容 (收起状态约120px)
    `这是一个综合性的大型项目，涵盖了前后端开发的各个方面。前端采用Vue3 + TypeScript + Vite构建，后端使用Node.js + Express + MongoDB。项目实现了用户认证、数据可视化、实时通信等多种功能。在开发过程中，我们重点关注了代码质量、性能优化和用户体验。通过模块化设计和组件复用，大大提高了开发效率。`,
    `深度技术分享：本项目是一个完整的企业级应用解决方案。技术栈包括微服务架构、容器化部署、CI/CD流水线等。前端使用React18配合Next.js实现SSR，后端采用Spring Boot + Redis + MySQL。项目还集成了Elasticsearch用于全文搜索，使用Docker进行容器化部署，通过Kubernetes进行集群管理。`,
    
    // 超长内容 (收起状态约160px+)
    `【企业级项目案例】这是一个真实的生产环境项目，服务于数万用户的大型电商平台。项目采用微服务架构，前端使用Vue3 + Element Plus构建管理后台，移动端使用Flutter开发。后端服务包括：用户服务(Spring Boot + JWT)、商品服务(Node.js + GraphQL)、订单服务(Python + FastAPI)、支付服务(Java + Spring Cloud)。数据存储采用MySQL主从复制 + Redis集群 + MongoDB分片。消息队列使用RabbitMQ，搜索引擎使用Elasticsearch。监控系统采用Prometheus + Grafana，日志收集使用ELK Stack。部署方面使用Docker容器化 + Kubernetes编排 + Jenkins CI/CD。整个系统支持高并发、高可用，日处理订单量超过10万单。`,
    `【开源项目贡献】参与了多个知名开源项目的开发，包括Vue.js生态、React组件库、Node.js工具链等。主要贡献包括：1) Vue Devtools性能优化，减少内存占用30%；2) Element Plus虚拟滚动组件重构，支持动态高度和无限滚动；3) Vite插件开发，提供TypeScript类型检查加速；4) ESLint规则扩展，支持Vue3 Composition API最佳实践。同时维护了几个个人开源项目，累计获得5000+ GitHub Stars。技术文章在掘金、思否等平台获得10万+阅读量。定期参与技术分享会，推广前端工程化和性能优化最佳实践。`
  ]
  
  return Array.from({ length: count }, (_, index) => {
    const category = categories[index % categories.length]
    const contentIndex = Math.floor(Math.random() * contentTemplates.length)
    const tagCount = Math.floor(Math.random() * 6) + 2 // 2-7个标签
    
    return {
      id: index + 1,
      title: `${category.name} - 项目 ${index + 1}${index < 10 ? ' (重点推荐)' : ''}`,
      content: contentTemplates[contentIndex],
      tags: Array.from({ length: tagCount }, 
        () => tags[Math.floor(Math.random() * tags.length)]
      ).filter((tag, idx, arr) => arr.indexOf(tag) === idx), // 去重
      expanded: false
    }
  })
}

// 切换展开状态
const toggleExpand = (item: DynamicItem) => {
  item.expanded = !item.expanded
}

// 切换全部展开状态
const toggleAllExpand = () => {
  const shouldExpand = !allExpanded.value
  dynamicItems.value.forEach(item => {
    item.expanded = shouldExpand
  })
}

// 获取标签类型
const getTagType = (index: number) => {
  const types = ['', 'success', 'info', 'warning', 'danger']
  return types[index % types.length]
}

// 格式化日期
const formatDate = (date: Date) => {
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

onMounted(() => {
  basicItems.value = generateBasicItems(8000)
  dynamicItems.value = generateDynamicItems(5000)
})
</script>

<style scoped>
.advanced-virtual-scroll {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.scroll-container {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

/* 基础项目样式 */
.basic-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
}

.basic-item:hover {
  background-color: #f5f7fa;
}

.item-index {
  width: 60px;
  font-weight: bold;
  color: #909399;
  flex-shrink: 0;
}

.item-content {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.item-description {
  font-size: 14px;
  color: #606266;
}

/* 动态项目样式 */
.dynamic-item {
  border-bottom: 1px solid #e4e7ed;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
  margin-bottom: 2px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.dynamic-item:hover {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-1px);
}

.item-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  cursor: pointer;
  gap: 12px;
  min-height: 60px;
  border-radius: 8px 8px 0 0;
}

.item-header .item-title {
  font-weight: 600;
  color: #1f2937;
  font-size: 16px;
  line-height: 1.5;
}

.item-body {
  padding: 0 20px 20px 52px;
  background: linear-gradient(to bottom, #fafbfc 0%, #ffffff 100%);
  border-radius: 0 0 8px 8px;
  border-top: 1px solid #f1f3f4;
}

.item-body p {
  margin: 0 0 16px 0;
  color: #4b5563;
  line-height: 1.7;
  font-size: 14px;
  text-align: justify;
  white-space: pre-line;
}

.item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.dynamic-item.expanded {
  background: linear-gradient(135deg, #fefefe 0%, #f0f9ff 100%);
  border: 1px solid #bfdbfe;
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.15);
}

.dynamic-item.expanded .item-header {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  border-radius: 8px 8px 0 0;
}

.dynamic-item.expanded .item-header .item-title {
  color: #1e40af;
}

/* 为不同类型的项目添加不同的左边框 */
.dynamic-item:nth-child(8n+1) { border-left: 4px solid #3b82f6; }
.dynamic-item:nth-child(8n+2) { border-left: 4px solid #10b981; }
.dynamic-item:nth-child(8n+3) { border-left: 4px solid #f59e0b; }
.dynamic-item:nth-child(8n+4) { border-left: 4px solid #ef4444; }
.dynamic-item:nth-child(8n+5) { border-left: 4px solid #8b5cf6; }
.dynamic-item:nth-child(8n+6) { border-left: 4px solid #06b6d4; }
.dynamic-item:nth-child(8n+7) { border-left: 4px solid #84cc16; }
.dynamic-item:nth-child(8n+8) { border-left: 4px solid #f97316; }

.item-meta {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  font-size: 12px;
}

.item-meta .el-icon {
  margin-right: 4px;
}
</style>
