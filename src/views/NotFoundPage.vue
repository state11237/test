<template>
  <div class="not-found-page">
    <el-container>
      <el-main class="main-content">
        <div class="not-found-content">
          <div class="error-illustration">
            <el-icon class="error-icon"><WarningFilled /></el-icon>
            <h1 class="error-code">404</h1>
            <h2 class="error-title">页面未找到</h2>
            <p class="error-description">
              抱歉，您访问的页面不存在或已被移除。
            </p>
          </div>
          
          <div class="suggested-actions">
            <h3>您可以尝试：</h3>
            <el-space direction="vertical" fill style="width: 100%; max-width: 400px;">
              <el-card shadow="hover" class="action-card" @click="$router.push('/virtual-scroll')">
                <div class="action-content">
                  <el-icon class="action-icon"><Lightning /></el-icon>
                  <div>
                    <h4>虚拟滚动演示</h4>
                    <p>体验高性能的虚拟滚动组件</p>
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover" class="action-card" @click="$router.push('/dynamic-components')">
                <div class="action-content">
                  <el-icon class="action-icon"><Grid /></el-icon>
                  <div>
                    <h4>动态组件</h4>
                    <p>查看JSON驱动的表单表格系统</p>
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover" class="action-card" @click="$router.push('/directives')">
                <div class="action-content">
                  <el-icon class="action-icon"><Setting /></el-icon>
                  <div>
                    <h4>自定义指令</h4>
                    <p>了解Vue的自定义指令开发</p>
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover" class="action-card" @click="$router.push('/file-upload')">
                <div class="action-content">
                  <el-icon class="action-icon"><Upload /></el-icon>
                  <div>
                    <h4>大文件上传</h4>
                    <p>体验分片上传和断点续传</p>
                  </div>
                </div>
              </el-card>
            </el-space>
          </div>
          
          <div class="navigation-buttons">
            <el-space>
              <el-button type="primary" @click="$router.push('/virtual-scroll')">
                <el-icon><HomeFilled /></el-icon>
                返回首页
              </el-button>
              <el-button @click="$router.go(-1)">
                <el-icon><ArrowLeft /></el-icon>
                返回上页
              </el-button>
              <el-button type="info" @click="$router.push('/about')">
                <el-icon><InfoFilled /></el-icon>
                关于项目
              </el-button>
            </el-space>
          </div>
          
          <div class="help-info">
            <el-alert
              title="需要帮助？"
              type="info"
              :closable="false"
              show-icon
            >
              <template #default>
                <p>如果您认为这是一个错误，或者需要技术支持，请检查以下内容：</p>
                <ul>
                  <li>确认URL拼写是否正确</li>
                  <li>检查路由配置是否完整</li>
                  <li>查看浏览器控制台是否有错误信息</li>
                  <li>尝试刷新页面或清除浏览器缓存</li>
                </ul>
              </template>
            </el-alert>
          </div>
          
          <div class="debug-info" v-if="showDebugInfo">
            <el-card>
              <template #header>
                <div class="debug-header">
                  <span>调试信息</span>
                  <el-button size="small" @click="showDebugInfo = false">隐藏</el-button>
                </div>
              </template>
              <el-descriptions :column="1" border size="small">
                <el-descriptions-item label="当前路径">{{ currentPath }}</el-descriptions-item>
                <el-descriptions-item label="来源页面">{{ document.referrer || '直接访问' }}</el-descriptions-item>
                <el-descriptions-item label="用户代理">{{ navigator.userAgent }}</el-descriptions-item>
                <el-descriptions-item label="时间戳">{{ new Date().toLocaleString() }}</el-descriptions-item>
              </el-descriptions>
            </el-card>
          </div>
          
          <div class="toggle-debug">
            <el-button 
              size="small" 
              type="info" 
              text 
              @click="showDebugInfo = !showDebugInfo"
            >
              {{ showDebugInfo ? '隐藏' : '显示' }}调试信息
            </el-button>
          </div>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { 
  WarningFilled, Lightning, Grid, Setting, Upload, 
  HomeFilled, ArrowLeft, InfoFilled 
} from '@element-plus/icons-vue'

const route = useRoute()
const showDebugInfo = ref(false)

const currentPath = computed(() => route.fullPath)
</script>

<style scoped>
.not-found-page {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.main-content {
  max-width: 800px;
  padding: 40px 20px;
}

.not-found-content {
  text-align: center;
}

.error-illustration {
  margin-bottom: 40px;
}

.error-icon {
  font-size: 120px;
  color: #f56c6c;
  margin-bottom: 20px;
}

.error-code {
  font-size: 80px;
  font-weight: bold;
  color: #409eff;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.error-title {
  font-size: 32px;
  color: #303133;
  margin: 16px 0;
}

.error-description {
  font-size: 16px;
  color: #606266;
  margin-bottom: 40px;
}

.suggested-actions {
  margin-bottom: 40px;
}

.suggested-actions h3 {
  color: #303133;
  margin-bottom: 20px;
}

.action-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.action-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px;
}

.action-icon {
  font-size: 24px;
  color: #409eff;
  flex-shrink: 0;
}

.action-content h4 {
  margin: 0 0 4px 0;
  color: #303133;
  font-size: 16px;
}

.action-content p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.navigation-buttons {
  margin-bottom: 30px;
}

.help-info {
  max-width: 600px;
  margin: 0 auto 30px auto;
  text-align: left;
}

.help-info ul {
  margin: 12px 0 0 0;
  padding-left: 20px;
}

.help-info li {
  margin: 8px 0;
  color: #606266;
}

.debug-info {
  max-width: 600px;
  margin: 0 auto 20px auto;
  text-align: left;
}

.debug-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toggle-debug {
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .error-code {
    font-size: 60px;
  }
  
  .error-title {
    font-size: 24px;
  }
  
  .error-icon {
    font-size: 80px;
  }
  
  .navigation-buttons .el-space {
    flex-direction: column;
    width: 100%;
  }
  
  .navigation-buttons .el-button {
    width: 100%;
  }
  
  .action-content {
    flex-direction: column;
    text-align: center;
  }
}

/* 动画效果 */
@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

.error-icon {
  animation: bounce 2s infinite;
}

.error-code {
  animation: fadeInUp 0.8s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
