<template>
  <div class="directive-demo">
    <el-card>
      <template #header>
        <h2>自定义指令演示</h2>
      </template>
      
      <DirectiveDemo />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import DirectiveDemo from '../components/DirectiveDemo.vue'
</script>

<style scoped>
.directive-demo {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}
</style>
