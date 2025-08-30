<template>
  <div class="list-item">
    <el-avatar :size="40" :src="item.avatar" />
    <div class="item-content">
      <div class="item-title">{{ item.name }}</div>
      <div class="item-subtitle">{{ item.email }}</div>
    </div>
    <div class="item-actions">
      <el-tag :type="item.status === 'active' ? 'success' : 'info'">
        {{ item.status === 'active' ? '在线' : '离线' }}
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ItemData {
  id: number
  name: string
  email: string
  avatar: string
  status: 'active' | 'inactive'
}

interface Props {
  item: ItemData
  index: number
}

defineProps<Props>()
</script>

<style scoped>
.list-item {
  display: flex;
  align-items: center;
  padding: 12px;
  gap: 12px;
  width: 100%;
  transition: background-color 0.2s;
}

.list-item:hover {
  background-color: #f5f7fa;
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

.item-subtitle {
  font-size: 14px;
  color: #909399;
}

.item-actions {
  flex-shrink: 0;
}
</style>
