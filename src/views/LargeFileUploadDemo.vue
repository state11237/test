<template>
  <div class="large-file-upload-demo">
    <el-card>
      <template #header>
        <h2>大文件上传演示</h2>
      </template>
      
      <LargeFileUpload />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import LargeFileUpload from '../components/LargeFileUpload.vue'
</script>

<style scoped>
.large-file-upload-demo {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}
</style>
