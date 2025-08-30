<template>
  <div class="about-page">
    <el-container>
      <el-main class="main-content">
        <el-card class="about-card">
          <template #header>
            <div class="card-header">
              <el-icon class="header-icon"><InfoFilled /></el-icon>
              <h2>关于本项目</h2>
            </div>
          </template>
          
          <div class="about-content">
            <el-row :gutter="24">
              <el-col :span="16">
                <div class="project-info">
                  <h3>🚀 项目简介</h3>
                  <p>
                    这是一个基于 <strong>Vue3 + TypeScript + Element Plus</strong> 构建的综合学习演示项目，
                    旨在展示现代前端开发的核心技术和最佳实践。
                  </p>
                  
                  <h3>✨ 核心特性</h3>
                  <el-space direction="vertical" fill style="width: 100%">
                    <el-tag type="primary" size="large">
                      <el-icon><Lightning /></el-icon>
                      高性能虚拟滚动 - 支持10,000+数据流畅渲染
                    </el-tag>
                    <el-tag type="success" size="large">
                      <el-icon><Grid /></el-icon>
                      JSON驱动动态组件 - 配置式表单表格系统
                    </el-tag>
                    <el-tag type="warning" size="large">
                      <el-icon><Setting /></el-icon>
                      自定义指令系统 - 复制和权限控制
                    </el-tag>
                    <el-tag type="danger" size="large">
                      <el-icon><Upload /></el-icon>
                      大文件上传 - 分片上传和断点续传
                    </el-tag>
                  </el-space>
                  
                  <h3>🎯 学习目标</h3>
                  <ul class="learning-goals">
                    <li>深入理解Vue3 Composition API和响应式系统</li>
                    <li>掌握TypeScript在复杂项目中的应用</li>
                    <li>学习虚拟滚动等性能优化技术</li>
                    <li>理解组件化架构设计原则</li>
                    <li>掌握大文件处理和网络优化</li>
                  </ul>
                  
                  <h3>🛠️ 技术栈</h3>
                  <div class="tech-stack">
                    <el-tag effect="plain" type="primary">Vue 3.5.17</el-tag>
                    <el-tag effect="plain" type="success">TypeScript 5.8.3</el-tag>
                    <el-tag effect="plain" type="warning">Element Plus 2.10.4</el-tag>
                    <el-tag effect="plain" type="info">Vue Router 4.5.1</el-tag>
                    <el-tag effect="plain" type="danger">Vite 7.0.4</el-tag>
                  </div>
                </div>
              </el-col>
              
              <el-col :span="8">
                <div class="stats-panel">
                  <el-card shadow="hover" class="stat-card">
                    <el-statistic
                      title="代码行数"
                      :value="3500"
                      suffix="+"
                    >
                      <template #prefix>
                        <el-icon><Document /></el-icon>
                      </template>
                    </el-statistic>
                  </el-card>
                  
                  <el-card shadow="hover" class="stat-card">
                    <el-statistic
                      title="组件数量"
                      :value="15"
                      suffix="个"
                    >
                      <template #prefix>
                        <el-icon><Cpu /></el-icon>
                      </template>
                    </el-statistic>
                  </el-card>
                  
                  <el-card shadow="hover" class="stat-card">
                    <el-statistic
                      title="支持数据量"
                      :value="10000"
                      suffix="+"
                    >
                      <template #prefix>
                        <el-icon><DataBoard /></el-icon>
                      </template>
                    </el-statistic>
                  </el-card>
                  
                  <el-card shadow="hover" class="stat-card">
                    <el-statistic
                      title="开发时间"
                      :value="2"
                      suffix="天"
                    >
                      <template #prefix>
                        <el-icon><Timer /></el-icon>
                      </template>
                    </el-statistic>
                  </el-card>
                </div>
              </el-col>
            </el-row>
            
            <el-divider />
            
            <div class="project-structure">
              <h3>📁 项目结构</h3>
              <el-tree
                :data="projectStructure"
                :props="{ label: 'name', children: 'children' }"
                default-expand-all
                :expand-on-click-node="false"
              >
                <template #default="{ node, data }">
                  <span class="tree-node">
                    <el-icon v-if="data.type === 'folder'"><FolderOpened /></el-icon>
                    <el-icon v-else-if="data.type === 'vue'"><Monitor /></el-icon>
                    <el-icon v-else-if="data.type === 'ts'"><Setting /></el-icon>
                    <el-icon v-else><Document /></el-icon>
                    {{ data.name }}
                    <el-tag v-if="data.description" size="small" type="info" effect="plain" style="margin-left: 8px;">
                      {{ data.description }}
                    </el-tag>
                  </span>
                </template>
              </el-tree>
            </div>
            
            <el-divider />
            
            <div class="author-info">
              <h3>👨‍💻 开发信息</h3>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="项目名称">Vue3 学习演示项目</el-descriptions-item>
                <el-descriptions-item label="版本">v1.0.0</el-descriptions-item>
                <el-descriptions-item label="开发工具">VS Code + GitHub Copilot</el-descriptions-item>
                <el-descriptions-item label="构建工具">Vite</el-descriptions-item>
                <el-descriptions-item label="包管理器">npm</el-descriptions-item>
                <el-descriptions-item label="开发日期">2025年7月22日</el-descriptions-item>
              </el-descriptions>
            </div>
            
            <div class="action-buttons">
              <el-space>
                <el-button type="primary" @click="$router.push('/virtual-scroll')">
                  <el-icon><Lightning /></el-icon>
                  体验虚拟滚动
                </el-button>
                <el-button type="success" @click="$router.push('/dynamic-components')">
                  <el-icon><Grid /></el-icon>
                  查看动态组件
                </el-button>
                <el-button type="warning" @click="$router.push('/directives')">
                  <el-icon><Setting /></el-icon>
                  自定义指令
                </el-button>
                <el-button type="danger" @click="$router.push('/file-upload')">
                  <el-icon><Upload /></el-icon>
                  文件上传
                </el-button>
              </el-space>
            </div>
          </div>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { 
  InfoFilled, Lightning, Grid, Setting, Upload, Document, 
  Cpu, DataBoard, Timer, FolderOpened, Monitor 
} from '@element-plus/icons-vue'

const projectStructure = [
  {
    name: 'src',
    type: 'folder',
    children: [
      {
        name: 'components',
        type: 'folder',
        description: '可复用组件',
        children: [
          { name: 'VirtualScroll.vue', type: 'vue', description: '基础虚拟滚动' },
          { name: 'DynamicVirtualScroll.vue', type: 'vue', description: '动态高度虚拟滚动' },
          { name: 'DynamicForm.vue', type: 'vue', description: '动态表单' },
          { name: 'DynamicTable.vue', type: 'vue', description: '动态表格' },
          { name: 'LargeFileUpload.vue', type: 'vue', description: '大文件上传' }
        ]
      },
      {
        name: 'views',
        type: 'folder',
        description: '页面组件',
        children: [
          { name: 'VirtualScrollDemo.vue', type: 'vue', description: '虚拟滚动演示' },
          { name: 'DynamicComponentsDemo.vue', type: 'vue', description: '动态组件演示' },
          { name: 'DirectiveDemo.vue', type: 'vue', description: '指令演示' },
          { name: 'LargeFileUploadDemo.vue', type: 'vue', description: '文件上传演示' }
        ]
      },
      {
        name: 'types',
        type: 'folder',
        description: '类型定义',
        children: [
          { name: 'dynamic-components.ts', type: 'ts', description: '动态组件类型' }
        ]
      },
      {
        name: 'directives',
        type: 'folder',
        description: '自定义指令',
        children: [
          { name: 'index.ts', type: 'ts', description: '指令实现' }
        ]
      },
      {
        name: 'router',
        type: 'folder',
        description: '路由配置',
        children: [
          { name: 'index.ts', type: 'ts', description: '路由定义' }
        ]
      }
    ]
  }
]
</script>

<style scoped>
.about-page {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
}

.about-card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
}

.card-header h2 {
  margin: 0;
  color: #303133;
}

.about-content {
  line-height: 1.8;
}

.project-info h3 {
  color: #409eff;
  margin: 24px 0 12px 0;
  font-size: 18px;
}

.project-info p {
  color: #606266;
  margin-bottom: 16px;
}

.learning-goals {
  color: #606266;
  padding-left: 20px;
}

.learning-goals li {
  margin: 8px 0;
}

.tech-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.stats-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stat-card {
  text-align: center;
}

.project-structure {
  margin-top: 24px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-info {
  margin-top: 24px;
}

.action-buttons {
  margin-top: 32px;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .about-page {
    padding: 10px;
  }
  
  .action-buttons .el-space {
    flex-direction: column;
    width: 100%;
  }
  
  .action-buttons .el-button {
    width: 100%;
  }
}
</style>
