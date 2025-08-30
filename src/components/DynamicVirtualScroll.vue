<template>
  <div class="dynamic-virtual-scroll-container" ref="containerRef" @scroll="handleScroll">
    <div class="dynamic-virtual-scroll-content" :style="{ height: totalHeight + 'px' }">
      <div
        class="dynamic-virtual-scroll-viewport"
        :style="{
          transform: `translateY(${startOffset}px)`
        }"
      >
        <div
          v-for="item in visibleItems"
          :key="item.index"
          class="dynamic-virtual-scroll-item"
          :ref="el => setItemRef(el, item.index)"
        >
          <slot :item="item.data" :index="item.index" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'

interface Props {
  items: any[]
  estimatedHeight: number
  containerHeight: number
  bufferSize?: number
}

const props = withDefaults(defineProps<Props>(), {
  bufferSize: 5
})

const containerRef = ref<HTMLElement>()
const scrollTop = ref(0)
const itemHeights = ref<number[]>([])
const itemOffsets = ref<number[]>([])
const itemRefs = ref<Map<number, HTMLElement>>(new Map())

// 初始化高度数组
const initializeHeights = () => {
  itemHeights.value = new Array(props.items.length).fill(props.estimatedHeight)
  updateOffsets()
}

// 更新所有项目的偏移量
const updateOffsets = () => {
  const offsets = [0]
  for (let i = 1; i < props.items.length; i++) {
    offsets[i] = offsets[i - 1] + itemHeights.value[i - 1]
  }
  itemOffsets.value = offsets
}

// 计算总高度
const totalHeight = computed(() => {
  if (itemOffsets.value.length === 0) return 0
  const lastIndex = props.items.length - 1
  return itemOffsets.value[lastIndex] + itemHeights.value[lastIndex]
})

// 查找在指定偏移量处的索引
const findIndexAtOffset = (offset: number): number => {
  let left = 0
  let right = itemOffsets.value.length - 1
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    if (itemOffsets.value[mid] <= offset) {
      left = mid + 1
    } else {
      right = mid - 1
    }
  }
  
  return Math.max(0, right)
}

// 计算可见区域的开始和结束索引
const startIndex = computed(() => {
  const index = findIndexAtOffset(scrollTop.value)
  return Math.max(0, index - props.bufferSize)
})

const endIndex = computed(() => {
  const visibleHeight = props.containerHeight
  const endOffset = scrollTop.value + visibleHeight
  const index = findIndexAtOffset(endOffset)
  return Math.min(props.items.length - 1, index + props.bufferSize)
})

// 计算起始偏移量
const startOffset = computed(() => {
  return startIndex.value > 0 ? itemOffsets.value[startIndex.value] : 0
})

// 获取可见的项目
const visibleItems = computed(() => {
  const items = []
  for (let i = startIndex.value; i <= endIndex.value; i++) {
    if (props.items[i]) {
      items.push({
        index: i,
        data: props.items[i]
      })
    }
  }
  return items
})

// 设置项目引用
const setItemRef = (el: any, index: number) => {
  if (el && el instanceof HTMLElement) {
    itemRefs.value.set(index, el)
  } else {
    itemRefs.value.delete(index)
  }
}

// 测量项目高度
const measureItemHeights = async () => {
  await nextTick()
  
  let hasChanged = false
  
  for (const [index, el] of itemRefs.value.entries()) {
    const height = el.offsetHeight
    if (Math.abs(itemHeights.value[index] - height) > 1) {
      itemHeights.value[index] = height
      hasChanged = true
    }
  }
  
  if (hasChanged) {
    updateOffsets()
  }
}

// 处理滚动事件
const handleScroll = (event: Event) => {
  const target = event.target as HTMLElement
  scrollTop.value = target.scrollTop
}

// 监听可见项目变化，重新测量高度
watch(visibleItems, measureItemHeights, { flush: 'post' })

// 监听数据变化
watch(() => props.items.length, initializeHeights)

onMounted(() => {
  if (containerRef.value) {
    containerRef.value.style.height = props.containerHeight + 'px'
  }
  initializeHeights()
})
</script>

<style scoped>
.dynamic-virtual-scroll-container {
  overflow-y: auto;
  position: relative;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.dynamic-virtual-scroll-content {
  position: relative;
}

.dynamic-virtual-scroll-viewport {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}

.dynamic-virtual-scroll-item {
  min-height: 1px;
}
</style>
