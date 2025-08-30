<template>
  <div id="app">
    <!-- 导航栏 -->
    <el-container>
      <el-header class="app-header">
        <div class="header-content">
          <div class="logo">
            <h2>Vue3 + Element Plus 演示项目</h2>
          </div>
          
          <!-- 导航菜单 -->
          <el-menu
            mode="horizontal"
            :default-active="$route.name"
            class="nav-menu"
            @select="handleMenuSelect"
          >
            <el-menu-item index="VirtualScroll">
              <el-icon><List /></el-icon>
              虚拟滚动
            </el-menu-item>
            <el-menu-item index="VirtualScrollAnimation">
              <el-icon><VideoPlay /></el-icon>
              动画原理
            </el-menu-item>
            <el-menu-item index="Directives">
              <el-icon><Setting /></el-icon>
              自定义指令
            </el-menu-item>
            <el-menu-item index="FileUpload">
              <el-icon><Upload /></el-icon>
              文件上传
            </el-menu-item>
            <el-menu-item index="DynamicComponents">
              <el-icon><Grid /></el-icon>
              动态组件
            </el-menu-item>
            <el-menu-item index="FormLinkage">
              <el-icon><Connection /></el-icon>
              表单联动
            </el-menu-item>
            <el-menu-item index="AsyncTable">
              <el-icon><DataLine /></el-icon>
              异步数据表格
            </el-menu-item>
            <el-menu-item index="About">
              <el-icon><InfoFilled /></el-icon>
              关于项目
            </el-menu-item>
          </el-menu>
        </div>
      </el-header>
      
      <el-main class="app-main">
        <!-- 路由视图 -->
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { List, Setting, Upload, Grid, InfoFilled, VideoPlay, Connection, DataLine } from '@element-plus/icons-vue'

const router = useRouter()

const handleMenuSelect = (index: string) => {
  router.push({ name: index })
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100vh;
}

.app-header {
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  padding: 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.logo h2 {
  margin: 0;
  color: #303133;
  font-size: 20px;
}

.nav-menu {
  border-bottom: none;
}

.app-main {
  padding: 0;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

/* 响应式布局 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    height: auto;
    padding: 10px 20px;
  }
  
  .logo {
    margin-bottom: 10px;
  }
  
  .nav-menu {
    width: 100%;
    justify-content: center;
  }
}
</style>