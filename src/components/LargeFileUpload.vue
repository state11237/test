<template>
  <div class="large-file-upload">
    <el-row :gutter="24">
      <!-- 左侧：上传区域 -->
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>大文件上传</span>
              <el-tag type="success">分片上传</el-tag>
            </div>
          </template>
          
          <!-- 拖拽上传区域 -->
          <div 
            class="upload-area"
            :class="{
              'drag-over': isDragOver,
              'uploading': isUploading 
            }"
            @drop="handleDrop"
            @dragover="handleDragOver"
            @dragleave="handleDragLeave"
            @click="selectFile"
          >
            <div class="upload-content">
              <el-icon class="upload-icon" :size="48">
                <component :is="isUploading ? 'Loading' : 'UploadFilled'" />
              </el-icon>
              <div class="upload-text">
                <p class="primary-text">
                  {{ isUploading ? '上传中...' : '点击或拖拽文件到此处' }}
                </p>
                <p class="secondary-text">
                  支持大文件上传，推荐文件大小：10MB - 2GB
                </p>
              </div>
            </div>
          </div>
          
          <!-- 文件选择器 -->
          <input
            ref="fileInputRef"
            type="file"
            style="display: none;"
            @change="handleFileSelect"
            accept="*/*"
          />
          
          <!-- 上传配置 -->
          <el-divider />
          <div class="upload-config">
            <el-row :gutter="16">
              <el-col :span="8">
                <div class="config-item">
                  <label>分片大小:</label>
                  <el-select v-model="chunkSize" size="small">
                    <el-option label="1MB" :value="1 * 1024 * 1024" />
                    <el-option label="2MB" :value="2 * 1024 * 1024" />
                    <el-option label="5MB" :value="5 * 1024 * 1024" />
                    <el-option label="10MB" :value="10 * 1024 * 1024" />
                  </el-select>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="config-item">
                  <label>并发数:</label>
                  <el-input-number 
                    v-model="concurrency" 
                    :min="1" 
                    :max="10" 
                    size="small"
                  />
                </div>
              </el-col>
              <el-col :span="8">
                <div class="config-item">
                  <el-checkbox v-model="enableMD5">MD5 校验</el-checkbox>
                  <el-checkbox v-model="enableResume">断点续传</el-checkbox>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-card>
        
        <!-- 上传列表 -->
        <el-card v-if="uploadList.length > 0" style="margin-top: 16px;">
          <template #header>
            <div class="card-header">
              <span>上传列表</span>
              <el-space>
                <el-button 
                  size="small" 
                  type="warning" 
                  @click="pauseAllUploads"
                  :disabled="!hasUploadingFiles"
                >
                  全部暂停
                </el-button>
                <el-button 
                  size="small" 
                  type="success" 
                  @click="resumeAllUploads"
                  :disabled="!hasPausedFiles"
                >
                  全部恢复
                </el-button>
                <el-button 
                  size="small" 
                  type="danger" 
                  @click="clearAll"
                  :disabled="isUploading"
                >
                  清空列表
                </el-button>
              </el-space>
            </div>
          </template>
          
          <div class="upload-list">
            <div 
              v-for="file in uploadList" 
              :key="file.id" 
              class="upload-item"
              :class="{ 'error': file.status === 'error' }"
            >
              <!-- 文件信息 -->
              <div class="file-info">
                <div class="file-name">
                  <el-icon :size="20">
                    <Document />
                  </el-icon>
                  <span>{{ file.name }}</span>
                </div>
                <div class="file-meta">
                  <span class="file-size">{{ formatFileSize(file.size) }}</span>
                  <el-tag 
                    :type="getStatusTagType(file.status)" 
                    size="small"
                  >
                    {{ getStatusText(file.status) }}
                  </el-tag>
                </div>
              </div>
              
              <!-- 进度条 -->
              <div class="progress-section">
                <el-progress 
                  :percentage="file.progress" 
                  :status="file.status === 'error' ? 'exception' : file.status === 'success' ? 'success' : undefined"
                  :stroke-width="8"
                />
                <div class="progress-info">
                  <span class="speed">{{ file.speed }}</span>
                  <span class="time">{{ file.remainingTime }}</span>
                </div>
              </div>
              
              <!-- 分片信息 -->
              <div v-if="file.chunks && file.chunks.length > 0" class="chunks-info">
                <div class="chunks-header">
                  <span>分片详情 ({{ file.chunks.length }} 个分片)</span>
                  <el-button 
                    size="small" 
                    type="text" 
                    @click="file.showChunks = !file.showChunks"
                  >
                    {{ file.showChunks ? '收起' : '展开' }}
                  </el-button>
                </div>
                <div v-if="file.showChunks" class="chunks-grid">
                  <div 
                    v-for="(chunk, index) in file.chunks" 
                    :key="index"
                    class="chunk-item"
                    :class="{ 
                      'success': chunk.status === 'success',
                      'error': chunk.status === 'error',
                      'uploading': chunk.status === 'uploading'
                    }"
                    :title="`分片 ${index + 1}: ${chunk.status}`"
                  >
                    {{ index + 1 }}
                  </div>
                </div>
              </div>
              
              <!-- 操作按钮 -->
              <div class="file-actions">
                <el-button 
                  v-if="file.status === 'paused' || file.status === 'error'"
                  size="small" 
                  type="primary" 
                  @click="resumeUpload(file)"
                >
                  <el-icon><VideoPlay /></el-icon>
                  {{ file.status === 'error' ? '重试' : '继续' }}
                </el-button>
                <el-button 
                  v-if="file.status === 'uploading'"
                  size="small" 
                  type="warning" 
                  @click="pauseUpload(file)"
                >
                  <el-icon><VideoPause /></el-icon>
                  暂停
                </el-button>
                <el-button 
                  v-if="file.status === 'success' || file.status === 'error'"
                  size="small" 
                  type="info" 
                  @click="restartUpload(file)"
                >
                  <el-icon><VideoPlay /></el-icon>
                  重新上传
                </el-button>
                <el-button 
                  size="small" 
                  type="danger" 
                  @click="removeFile(file)"
                  :disabled="file.status === 'uploading'"
                >
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <!-- 右侧：原理说明和统计 -->
      <el-col :span="8">
        <!-- 统计信息 -->
        <el-card>
          <template #header>
            <span>上传统计</span>
          </template>
          
          <el-descriptions :column="1" size="small" border>
            <el-descriptions-item label="总文件数">
              {{ uploadList.length }}
            </el-descriptions-item>
            <el-descriptions-item label="上传中">
              {{ uploadList.filter(f => f.status === 'uploading').length }}
            </el-descriptions-item>
            <el-descriptions-item label="已完成">
              {{ uploadList.filter(f => f.status === 'success').length }}
            </el-descriptions-item>
            <el-descriptions-item label="失败/暂停">
              {{ uploadList.filter(f => ['error', 'paused'].includes(f.status)).length }}
            </el-descriptions-item>
            <el-descriptions-item label="网络状态">
              <el-tag :type="networkStatus === 'online' ? 'success' : 'danger'" size="small">
                {{ networkStatus === 'online' ? '🌐 在线' : '🔌 离线' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="总大小">
              {{ formatFileSize(totalSize) }}
            </el-descriptions-item>
            <el-descriptions-item label="已上传">
              {{ formatFileSize(uploadedSize) }}
            </el-descriptions-item>
            <el-descriptions-item label="平均速度">
              {{ averageSpeed }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
        
        <!-- 原理说明 -->
        <el-card style="margin-top: 16px;">
          <template #header>
            <span>技术原理</span>
          </template>
          
          <el-steps direction="vertical" :active="currentStep" size="small">
            <el-step title="文件分片" description="将大文件分割成小块" />
            <el-step title="MD5计算" description="为每个分片计算哈希值" />
            <el-step title="并发上传" description="同时上传多个分片" />
            <el-step title="进度合并" description="汇总所有分片进度" />
            <el-step title="服务端合并" description="重组分片为完整文件" />
          </el-steps>
          
          <el-divider />
          
          <div class="tech-features">
            <h4>核心特性</h4>
            <ul>
              <li><strong>分片上传</strong>: 大文件分割为小块</li>
              <li><strong>断点续传</strong>: 支持暂停和恢复</li>
              <li><strong>并发控制</strong>: 限制同时上传数量</li>
              <li><strong>进度监控</strong>: 实时显示上传进度</li>
              <li><strong>错误重试</strong>: 自动重试失败的分片</li>
              <li><strong>MD5校验</strong>: 确保文件完整性</li>
            </ul>
          </div>
        </el-card>
        
        <!-- 网络监控 -->
        <el-card style="margin-top: 16px;">
          <template #header>
            <span>网络监控</span>
          </template>
          
          <div class="network-monitor">
            <div class="monitor-item">
              <span class="label">网络状态:</span>
              <el-tag :type="networkStatus === 'online' ? 'success' : 'danger'">
                {{ networkStatus === 'online' ? '在线' : '离线' }}
              </el-tag>
            </div>
            <div class="monitor-item">
              <span class="label">当前带宽:</span>
              <span class="value">{{ currentBandwidth }}</span>
            </div>
            <div class="monitor-item">
              <span class="label">请求队列:</span>
              <span class="value">{{ requestQueue.length }} 个请求</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Document, 
  VideoPlay, 
  VideoPause, 
  Delete 
} from '@element-plus/icons-vue'
import SparkMD5 from 'spark-md5'
import { uploadChunkAPI, checkChunksAPI, mergeChunksAPI } from '../utils/uploadAPI'

// 文件上传状态
const UploadStatus = {
  WAITING: 'waiting',
  UPLOADING: 'uploading', 
  PAUSED: 'paused',
  SUCCESS: 'success',
  ERROR: 'error'
} as const

// 分片状态
const ChunkStatus = {
  WAITING: 'waiting',
  UPLOADING: 'uploading',
  SUCCESS: 'success', 
  ERROR: 'error'
} as const

type UploadStatusType = typeof UploadStatus[keyof typeof UploadStatus]
type ChunkStatusType = typeof ChunkStatus[keyof typeof ChunkStatus]

// 分片接口
interface Chunk {
  index: number
  start: number
  end: number
  file: Blob
  hash: string
  status: ChunkStatusType
  progress: number
  retryCount: number
}

// 上传文件接口
interface UploadFile {
  id: string
  name: string
  size: number
  type: string
  file: File
  status: UploadStatusType
  progress: number
  chunks: Chunk[]
  hash: string
  speed: string
  remainingTime: string
  startTime: number
  uploadedSize: number
  showChunks: boolean
}

// 响应式数据
const fileInputRef = ref<HTMLInputElement>()
const isDragOver = ref(false)
const isUploading = ref(false)
const uploadList = ref<UploadFile[]>([])
const chunkSize = ref(5 * 1024 * 1024) // 5MB
const concurrency = ref(3)
const enableMD5 = ref(true)
const enableResume = ref(true)
const currentStep = ref(0)
const networkStatus = ref('online')
const requestQueue = ref<any[]>([])
const uploadControllers = ref<Map<string, AbortController>>(new Map())
const pausedUploads = ref<Set<string>>(new Set())

// 计算属性
/**
 * 计算所有文件的总大小
 */
const totalSize = computed(() => 
  uploadList.value.reduce((sum, file) => sum + file.size, 0)
)

/**
 * 计算已上传的数据总大小
 */
const uploadedSize = computed(() =>
  uploadList.value.reduce((sum, file) => sum + file.uploadedSize, 0)
)

/**
 * 计算平均上传速度
 * 基于所有正在上传的文件速度计算平均值
 */
const averageSpeed = computed(() => {
  const speeds = uploadList.value
    .filter(f => f.status === 'uploading')
    .map(f => f.speed)
    .filter(s => s !== '--')
  
  if (speeds.length === 0) return '--'
  
  const avgBytes = speeds.reduce((sum, speed) => {
    const value = parseFloat(speed.replace(/[^\d.]/g, ''))
    const unit = speed.toLowerCase()
    const multiplier = unit.includes('mb') ? 1024 * 1024 : 
                     unit.includes('kb') ? 1024 : 1
    return sum + value * multiplier
  }, 0) / speeds.length
  
  return formatSpeed(avgBytes)
})

/**
 * 模拟当前网络带宽
 * 实际项目中可以通过网络测试API获取真实带宽
 */
const currentBandwidth = computed(() => {
  // 模拟带宽检测
  return '10.5 Mbps'
})

/**
 * 检查是否有正在上传的文件
 */
const hasUploadingFiles = computed(() => 
  uploadList.value.some(f => f.status === UploadStatus.UPLOADING)
)

/**
 * 检查是否有暂停或失败的文件
 */
const hasPausedFiles = computed(() => 
  uploadList.value.some(f => f.status === UploadStatus.PAUSED || f.status === UploadStatus.ERROR)
)

// 事件处理
/**
 * 处理文件拖拽悬停事件
 * 当文件在上传区域上方拖拽时触发，设置拖拽高亮状态
 * @param e - 拖拽事件对象
 */
const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = true
}

/**
 * 处理文件拖拽离开事件
 * 当拖拽的文件离开上传区域时触发，移除拖拽高亮状态
 * @param e - 拖拽事件对象
 */
const handleDragLeave = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false
}

/**
 * 处理文件拖放事件
 * 当用户将文件拖放到上传区域时触发，获取文件并开始上传
 * @param e - 拖放事件对象
 */
const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false
  
  const files = Array.from(e.dataTransfer?.files || [])
  files.forEach(addFile)
}

/**
 * 触发文件选择对话框
 * 当用户点击上传区域时调用，打开系统文件选择器
 */
const selectFile = () => {
  fileInputRef.value?.click()
}

/**
 * 处理文件选择事件
 * 当用户通过文件选择器选择文件时触发，获取选中文件并添加到上传队列
 * @param e - 文件选择事件对象
 */
const handleFileSelect = (e: Event) => {
  const files = Array.from((e.target as HTMLInputElement).files || [])
  files.forEach(addFile)
  
  // 清空输入框
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

/**
 * 添加文件到上传列表
 * 验证文件大小和类型，创建上传文件对象并开始上传
 * @param file - 要上传的文件对象
 */
const addFile = async (file: File) => {
  if (file.size === 0) {
    ElMessage.warning('不能上传空文件')
    return
  }
  
  if (file.size > 5 * 1024 * 1024 * 1024) { // 5GB 限制
    ElMessage.warning('文件大小不能超过 5GB')
    return
  }
  
  const uploadFile: UploadFile = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name: file.name,
    size: file.size,
    type: file.type,
    file,
    status: UploadStatus.WAITING,
    progress: 0,
    chunks: [],
    hash: '',
    speed: '--',
    remainingTime: '--',
    startTime: 0,
    uploadedSize: 0,
    showChunks: false
  }
  
  uploadList.value.push(uploadFile)
  
  // 开始上传
  startUpload(uploadFile)
}

/**
 * 开始上传文件
 * 执行完整的文件上传流程：分片、MD5计算、断点续传检查、并发上传和合并
 * @param uploadFile - 要上传的文件对象
 */
const startUpload = async (uploadFile: UploadFile) => {
  try {
    // 检查是否被暂停
    if (pausedUploads.value.has(uploadFile.id)) {
      console.log(`⏸️ 文件 ${uploadFile.name} 处于暂停状态，跳过上传`)
      return
    }
    
    // 创建上传控制器用于取消请求
    const controller = new AbortController()
    uploadControllers.value.set(uploadFile.id, controller)
    
    currentStep.value = 1
    uploadFile.status = UploadStatus.UPLOADING
    uploadFile.startTime = Date.now()
    isUploading.value = true
    
    // 1. 创建分片
    await createChunks(uploadFile)
    currentStep.value = 2
    
    // 2. 计算文件 MD5 (可选)
    if (enableMD5.value) {
      await calculateFileMD5(uploadFile)
    } else {
      // 如果不计算MD5，使用文件名+大小+时间戳作为hash
      uploadFile.hash = `${uploadFile.name}_${uploadFile.size}_${Date.now()}`
    }
    currentStep.value = 3
    
    // 3. 检查已上传的分片 (断点续传)
    if (enableResume.value) {
      await checkUploadedChunks(uploadFile)
    }
    
    // 4. 并发上传分片
    await uploadChunks(uploadFile)
    currentStep.value = 4
    
    // 4.5. 最终检查所有分片是否上传成功
    const successChunks = uploadFile.chunks.filter(chunk => chunk.status === ChunkStatus.SUCCESS)
    console.log(`📊 最终检查: 成功分片 ${successChunks.length}/${uploadFile.chunks.length}`)
    
    if (successChunks.length !== uploadFile.chunks.length) {
      const failedChunks = uploadFile.chunks.filter(chunk => chunk.status !== ChunkStatus.SUCCESS)
      console.error(`❌ 分片检查失败:`, failedChunks.map(c => ({ index: c.index, status: c.status })))
      throw new Error(`分片上传不完整: 需要 ${uploadFile.chunks.length} 个，成功 ${successChunks.length} 个`)
    }
    
    // 5. 合并分片
    await mergeChunks(uploadFile)
    currentStep.value = 5
    
    uploadFile.status = UploadStatus.SUCCESS
    uploadFile.progress = 100
    ElMessage.success(`文件 ${uploadFile.name} 上传成功！`)
    
  } catch (error) {
    console.error('上传失败:', error)
    uploadFile.status = UploadStatus.ERROR
    ElMessage.error(`文件 ${uploadFile.name} 上传失败！`)
  } finally {
    isUploading.value = uploadList.value.some(f => f.status === UploadStatus.UPLOADING)
  }
}

/**
 * 创建文件分片
 * 将大文件按照指定大小分割成多个小块，便于分片上传
 * @param uploadFile - 要分片的文件对象
 */
const createChunks = async (uploadFile: UploadFile): Promise<void> => {
  const chunks: Chunk[] = []
  const file = uploadFile.file
  const size = chunkSize.value
  const count = Math.ceil(file.size / size)
  
  for (let i = 0; i < count; i++) {
    const start = i * size
    const end = Math.min(start + size, file.size)
    const chunk = file.slice(start, end)
    
    chunks.push({
      index: i,
      start,
      end,
      file: chunk,
      hash: '',
      status: ChunkStatus.WAITING,
      progress: 0,
      retryCount: 0
    })
  }
  
  uploadFile.chunks = chunks
}

/**
 * 计算文件MD5哈希值
 * 使用SparkMD5库分块计算文件的MD5值，用于文件完整性校验和去重
 * @param uploadFile - 要计算MD5的文件对象
 */
const calculateFileMD5 = async (uploadFile: UploadFile): Promise<void> => {
  return new Promise((resolve, reject) => {
    const spark = new SparkMD5.ArrayBuffer()
    const fileReader = new FileReader()
    const file = uploadFile.file
    let currentChunk = 0
    const chunks = Math.ceil(file.size / chunkSize.value)
    
    fileReader.onload = (e) => {
      spark.append(e.target?.result as ArrayBuffer)
      currentChunk++
      
      if (currentChunk < chunks) {
        loadNext()
      } else {
        uploadFile.hash = spark.end()
        resolve()
      }
    }
    
    fileReader.onerror = reject
    
    const loadNext = () => {
      const start = currentChunk * chunkSize.value
      const end = Math.min(start + chunkSize.value, file.size)
      fileReader.readAsArrayBuffer(file.slice(start, end))
    }
    
    loadNext()
  })
}

/**
 * 检查已上传的分片状态
 * 用于断点续传功能，查询服务器已有的分片，避免重复上传
 * @param uploadFile - 要检查的文件对象
 */
const checkUploadedChunks = async (uploadFile: UploadFile): Promise<void> => {
  try {
    const result = await checkChunksAPI({
      filename: uploadFile.name,
      hash: uploadFile.hash,
      totalChunks: uploadFile.chunks.length
    })
    
    if (result.success) {
      result.uploadedChunks.forEach((index: number) => {
        if (uploadFile.chunks[index]) {
          uploadFile.chunks[index].status = ChunkStatus.SUCCESS
          uploadFile.chunks[index].progress = 100
        }
      })
      
      // 更新总进度
      updateProgress(uploadFile)
    }
  } catch (error) {
    console.log('检查分片状态失败，将重新上传所有分片:', error)
  }
}

/**
 * 并发上传所有分片
 * 使用信号量控制并发数量，同时上传多个分片以提高效率
 * @param uploadFile - 要上传分片的文件对象
 */
const uploadChunks = async (uploadFile: UploadFile): Promise<void> => {
  const pendingChunks = uploadFile.chunks.filter(chunk => 
    chunk.status !== ChunkStatus.SUCCESS
  )
  
  if (pendingChunks.length === 0) return
  
  // 控制并发数量
  const semaphore = new Semaphore(concurrency.value)
  
  const uploadPromises = pendingChunks.map(async (chunk) => {
    return semaphore.acquire().then(async (release) => {
      try {
        await uploadSingleChunk(uploadFile, chunk)
      } catch (error) {
        console.error(`分片 ${chunk.index} 上传失败:`, error)
        chunk.status = ChunkStatus.ERROR
      } finally {
        release()
      }
    })
  })
  
  // 等待所有分片上传完成（不会因为单个失败而中断）
  await Promise.allSettled(uploadPromises)
  
  // 检查是否还有失败的分片
  const failedChunks = uploadFile.chunks.filter(chunk => chunk.status === ChunkStatus.ERROR)
  if (failedChunks.length > 0) {
    console.error(`有 ${failedChunks.length} 个分片上传失败`)
    throw new Error(`有 ${failedChunks.length} 个分片上传失败，无法合并文件`)
  }
}

/**
 * 上传单个分片
 * 处理单个分片的上传逻辑，包括重试机制和错误处理
 * @param uploadFile - 所属的文件对象
 * @param chunk - 要上传的分片对象
 */
const uploadSingleChunk = async (uploadFile: UploadFile, chunk: Chunk): Promise<void> => {
  const maxRetries = 3
  
  while (chunk.retryCount < maxRetries) {
    // 检查是否被暂停
    if (pausedUploads.value.has(uploadFile.id)) {
      console.log(`⏸️ 检测到暂停状态，停止上传分片 ${chunk.index}`)
      chunk.status = ChunkStatus.WAITING
      return
    }
    
    try {
      chunk.status = ChunkStatus.UPLOADING
      
      const formData = new FormData()
      formData.append('chunk', chunk.file)
      formData.append('index', chunk.index.toString())
      formData.append('hash', uploadFile.hash)
      formData.append('filename', uploadFile.name)
      formData.append('totalChunks', uploadFile.chunks.length.toString())
      
      // 获取上传控制器信号
      const controller = uploadControllers.value.get(uploadFile.id)
      
      // 使用模拟 API
      const result = await uploadChunkAPI(formData, controller?.signal)
      
      if (result.success) {
        chunk.status = ChunkStatus.SUCCESS
        chunk.progress = 100
        updateProgress(uploadFile)
        break
      } else {
        throw new Error('Upload failed')
      }
      
    } catch (error) {
      // 如果是取消错误，直接返回
      if (error instanceof DOMException && error.name === 'AbortError') {
        console.log(`⏸️ 分片 ${chunk.index} 上传被取消`)
        chunk.status = ChunkStatus.WAITING
        return
      }
      
      chunk.retryCount++
      console.warn(`分片 ${chunk.index} 第 ${chunk.retryCount} 次重试失败:`, error)
      
      if (chunk.retryCount >= maxRetries) {
        chunk.status = ChunkStatus.ERROR
        console.error(`分片 ${chunk.index} 达到最大重试次数，标记为失败`)
        throw error
      }
      
      // 指数退避重试
      const delay = Math.pow(2, chunk.retryCount) * 1000
      console.log(`分片 ${chunk.index} 将在 ${delay}ms 后重试`)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
}

/**
 * 合并所有分片
 * 通知服务器将所有上传完成的分片合并成完整文件
 * @param uploadFile - 要合并分片的文件对象
 */
const mergeChunks = async (uploadFile: UploadFile): Promise<void> => {
  try {
    const result = await mergeChunksAPI({
      filename: uploadFile.name,
      hash: uploadFile.hash,
      totalChunks: uploadFile.chunks.length,
      size: uploadFile.size
    })
    
    if (!result.success) {
      throw new Error(result.message || '合并分片失败')
    }
    
    console.log('文件合并成功:', result.fileUrl)
    
  } catch (error) {
    console.error('合并分片失败:', error)
    throw error
  }
}

/**
 * 更新文件上传进度
 * 根据已完成分片数量计算总进度，并更新速度和剩余时间
 * @param uploadFile - 要更新进度的文件对象
 */
const updateProgress = (uploadFile: UploadFile) => {
  const successChunks = uploadFile.chunks.filter(c => c.status === ChunkStatus.SUCCESS)
  const progress = Math.round((successChunks.length / uploadFile.chunks.length) * 100)
  
  uploadFile.progress = progress
  uploadFile.uploadedSize = successChunks.length * chunkSize.value
  
  // 计算速度和剩余时间
  if (uploadFile.startTime) {
    const elapsed = (Date.now() - uploadFile.startTime) / 1000
    const speed = uploadFile.uploadedSize / elapsed
    const remaining = (uploadFile.size - uploadFile.uploadedSize) / speed
    
    uploadFile.speed = formatSpeed(speed)
    uploadFile.remainingTime = formatTime(remaining)
  }
}

/**
 * 暂停文件上传
 * 中断正在进行的分片上传，保存当前进度以便后续恢复
 * @param uploadFile - 要暂停的文件对象
 */
const pauseUpload = (uploadFile: UploadFile) => {
  console.log(`⏸️ 暂停上传: ${uploadFile.name}`)
  
  // 设置暂停状态
  uploadFile.status = UploadStatus.PAUSED
  pausedUploads.value.add(uploadFile.id)
  
  // 取消正在进行的请求
  const controller = uploadControllers.value.get(uploadFile.id)
  if (controller) {
    controller.abort()
    uploadControllers.value.delete(uploadFile.id)
  }
  
  // 将正在上传的分片状态改为等待
  uploadFile.chunks.forEach(chunk => {
    if (chunk.status === ChunkStatus.UPLOADING) {
      chunk.status = ChunkStatus.WAITING
      chunk.progress = 0
    }
  })
  
  // 更新全局上传状态
  isUploading.value = uploadList.value.some(f => f.status === UploadStatus.UPLOADING)
  
  ElMessage.info(`文件 ${uploadFile.name} 已暂停上传`)
}

/**
 * 恢复文件上传
 * 从暂停或错误状态恢复上传，继续未完成的分片
 * @param uploadFile - 要恢复的文件对象
 */
const resumeUpload = async (uploadFile: UploadFile) => {
  console.log(`▶️ 恢复上传: ${uploadFile.name}`)
  
  // 移除暂停标记
  pausedUploads.value.delete(uploadFile.id)
  
  // 如果是错误状态，重置错误的分片
  if (uploadFile.status === UploadStatus.ERROR) {
    uploadFile.chunks.forEach(chunk => {
      if (chunk.status === ChunkStatus.ERROR) {
        chunk.status = ChunkStatus.WAITING
        chunk.progress = 0
        chunk.retryCount = 0
      }
    })
  }
  
  // 继续上传
  await startUpload(uploadFile)
  
  ElMessage.success(`文件 ${uploadFile.name} 已恢复上传`)
}

/**
 * 重新上传文件
 * 清除之前的上传进度，从头开始重新上传文件
 * @param uploadFile - 要重新上传的文件对象
 */
const restartUpload = async (uploadFile: UploadFile) => {
  console.log(`🔄 重新上传: ${uploadFile.name}`)
  
  try {
    await ElMessageBox.confirm(
      `确定要重新上传文件 "${uploadFile.name}" 吗？这将清除之前的上传进度。`, 
      '确认重新上传',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 重置文件状态
    uploadFile.status = UploadStatus.WAITING
    uploadFile.progress = 0
    uploadFile.speed = '--'
    uploadFile.remainingTime = '--'
    uploadFile.uploadedSize = 0
    uploadFile.startTime = 0
    
    // 重置所有分片状态
    uploadFile.chunks.forEach(chunk => {
      chunk.status = ChunkStatus.WAITING
      chunk.progress = 0
      chunk.retryCount = 0
    })
    
    // 清理旧的控制器和暂停标记
    uploadControllers.value.delete(uploadFile.id)
    pausedUploads.value.delete(uploadFile.id)
    
    // 重新开始上传
    await startUpload(uploadFile)
    
    ElMessage.success(`文件 ${uploadFile.name} 已开始重新上传`)
    
  } catch (error) {
    // 用户取消操作
    if (error === 'cancel') {
      ElMessage.info('已取消重新上传')
    }
  }
}

/**
 * 从上传列表中移除文件
 * 删除指定文件及其相关数据，如果正在上传会先确认
 * @param uploadFile - 要移除的文件对象
 */
const removeFile = async (uploadFile: UploadFile) => {
  if (uploadFile.status === UploadStatus.UPLOADING) {
    await ElMessageBox.confirm('文件正在上传中，确定要删除吗？', '确认删除')
  }
  
  const index = uploadList.value.findIndex(f => f.id === uploadFile.id)
  if (index > -1) {
    uploadList.value.splice(index, 1)
  }
}

/**
 * 批量暂停所有正在上传的文件
 * 一次性暂停所有处于上传状态的文件
 */
const pauseAllUploads = () => {
  const uploadingFiles = uploadList.value.filter(f => f.status === UploadStatus.UPLOADING)
  
  if (uploadingFiles.length === 0) {
    ElMessage.info('没有正在上传的文件')
    return
  }
  
  uploadingFiles.forEach(file => pauseUpload(file))
  ElMessage.success(`已暂停 ${uploadingFiles.length} 个文件的上传`)
}

/**
 * 批量恢复所有暂停或失败的文件上传
 * 一次性恢复所有处于暂停或错误状态的文件
 */
const resumeAllUploads = async () => {
  const pausedFiles = uploadList.value.filter(f => 
    f.status === UploadStatus.PAUSED || f.status === UploadStatus.ERROR
  )
  
  if (pausedFiles.length === 0) {
    ElMessage.info('没有需要恢复的文件')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要恢复 ${pausedFiles.length} 个文件的上传吗？`,
      '确认批量恢复',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    // 逐个恢复上传，避免过多并发
    for (const file of pausedFiles) {
      await resumeUpload(file)
      // 稍作延迟，避免瞬间启动过多上传
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    ElMessage.success(`已恢复 ${pausedFiles.length} 个文件的上传`)
    
  } catch (error) {
    if (error === 'cancel') {
      ElMessage.info('已取消批量恢复')
    }
  }
}

/**
 * 清空所有文件
 * 清除上传列表中的所有文件，如果有正在上传的文件会先确认
 */
const clearAll = async () => {
  const uploadingFiles = uploadList.value.filter(f => f.status === UploadStatus.UPLOADING)
  
  if (uploadingFiles.length > 0) {
    await ElMessageBox.confirm('有文件正在上传中，确定要清空吗？', '确认清空')
  }
  
  uploadList.value = []
}

// 工具函数
/**
 * 格式化文件大小
 * 将字节数转换为可读的文件大小格式（B, KB, MB, GB, TB）
 * @param bytes - 文件大小（字节）
 * @returns 格式化后的文件大小字符串
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

/**
 * 格式化上传速度
 * 将每秒字节数转换为可读的速度格式
 * @param bytesPerSecond - 每秒传输的字节数
 * @returns 格式化后的速度字符串
 */
const formatSpeed = (bytesPerSecond: number): string => {
  if (bytesPerSecond === 0) return '--'
  return `${formatFileSize(bytesPerSecond)}/s`
}

/**
 * 格式化时间
 * 将秒数转换为可读的时间格式（HH:MM:SS 或 MM:SS）
 * @param seconds - 秒数
 * @returns 格式化后的时间字符串
 */
const formatTime = (seconds: number): string => {
  if (!isFinite(seconds) || seconds < 0) return '--'
  
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  } else {
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }
}

/**
 * 获取上传状态的中文文本
 * @param status - 上传状态枚举值
 * @returns 对应的中文状态文本
 */
const getStatusText = (status: UploadStatusType): string => {
  const statusMap: Record<UploadStatusType, string> = {
    [UploadStatus.WAITING]: '等待中',
    [UploadStatus.UPLOADING]: '上传中',
    [UploadStatus.PAUSED]: '已暂停',
    [UploadStatus.SUCCESS]: '已完成',
    [UploadStatus.ERROR]: '上传失败'
  }
  return statusMap[status]
}

/**
 * 获取状态标签的颜色类型
 * @param status - 上传状态枚举值
 * @returns 对应的Element Plus标签颜色类型
 */
const getStatusTagType = (status: UploadStatusType): string => {
  const typeMap: Record<UploadStatusType, string> = {
    [UploadStatus.WAITING]: 'info',
    [UploadStatus.UPLOADING]: 'primary',
    [UploadStatus.PAUSED]: 'warning',
    [UploadStatus.SUCCESS]: 'success',
    [UploadStatus.ERROR]: 'danger'
  }
  return typeMap[status]
}

/**
 * 信号量实现类
 * 用于控制并发上传的数量，避免同时发起过多请求
 */
class Semaphore {
  private count: number
  private waiting: Array<() => void> = []

  constructor(count: number) {
    this.count = count
  }

  /**
   * 获取信号量许可
   * @returns Promise<释放函数> - 返回一个释放许可的函数
   */
  acquire(): Promise<() => void> {
    return new Promise((resolve) => {
      if (this.count > 0) {
        this.count--
        resolve(() => {
          this.count++
          if (this.waiting.length > 0) {
            const next = this.waiting.shift()!
            next()
          }
        })
      } else {
        this.waiting.push(() => {
          this.count--
          resolve(() => {
            this.count++
            if (this.waiting.length > 0) {
              const next = this.waiting.shift()!
              next()
            }
          })
        })
      }
    })
  }
}

// 网络状态监听
/**
 * 处理网络重新连接事件
 * 当网络恢复时自动重试失败的上传
 */
const handleNetworkOnline = () => {
  console.log('🌐 网络已连接')
  networkStatus.value = 'online'
  ElMessage.success('网络已恢复，可以继续上传')
  
  // 自动恢复因网络错误暂停的上传
  const errorFiles = uploadList.value.filter(f => f.status === UploadStatus.ERROR)
  if (errorFiles.length > 0) {
    ElMessage.info(`检测到 ${errorFiles.length} 个失败的上传，将自动重试`)
    errorFiles.forEach(file => {
      setTimeout(() => resumeUpload(file), Math.random() * 2000) // 随机延迟重试
    })
  }
}

/**
 * 处理网络断开连接事件
 * 当网络断开时自动暂停所有上传
 */
const handleNetworkOffline = () => {
  console.log('🌐 网络已断开')
  networkStatus.value = 'offline'
  ElMessage.warning('网络连接已断开，上传将自动暂停')
  
  // 暂停所有正在上传的文件
  const uploadingFiles = uploadList.value.filter(f => f.status === UploadStatus.UPLOADING)
  uploadingFiles.forEach(file => pauseUpload(file))
}

/**
 * 组件挂载时的初始化操作
 * 检查网络状态并设置网络事件监听器
 */
onMounted(() => {
  // 检查初始网络状态
  networkStatus.value = navigator.onLine ? 'online' : 'offline'
  
  window.addEventListener('online', handleNetworkOnline)
  window.addEventListener('offline', handleNetworkOffline)
})

/**
 * 组件卸载时的清理操作
 * 移除网络事件监听器，防止内存泄漏
 */
onUnmounted(() => {
  window.removeEventListener('online', handleNetworkOnline)
  window.removeEventListener('offline', handleNetworkOffline)
})
</script>

<style scoped>
.large-file-upload {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 上传区域样式 */
.upload-area {
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafbfc;
}

.upload-area:hover {
  border-color: #409eff;
  background: #f0f9ff;
}

.upload-area.drag-over {
  border-color: #67c23a;
  background: #f0f9ff;
  transform: scale(1.02);
}

.upload-area.uploading {
  border-color: #e6a23c;
  background: #fdf6ec;
  cursor: not-allowed;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.upload-icon {
  color: #409eff;
}

.upload-text .primary-text {
  font-size: 16px;
  color: #303133;
  margin: 0 0 8px 0;
}

.upload-text .secondary-text {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 配置区域 */
.upload-config {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 6px;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-item label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

/* 上传列表 */
.upload-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.upload-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  background: white;
  transition: all 0.2s ease;
}

.upload-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.upload-item.error {
  border-color: #f56c6c;
  background: #fef0f0;
}

.file-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.file-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #303133;
}

.file-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-size {
  color: #909399;
  font-size: 14px;
}

/* 进度区域 */
.progress-section {
  margin-bottom: 12px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

/* 分片信息 */
.chunks-info {
  margin-bottom: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.chunks-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 12px;
}

.chunks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(40px, 1fr));
  gap: 4px;
}

.chunk-item {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.chunk-item.success {
  background: #67c23a;
  color: white;
  border-color: #67c23a;
}

.chunk-item.error {
  background: #f56c6c;
  color: white;
  border-color: #f56c6c;
}

.chunk-item.uploading {
  background: #409eff;
  color: white;
  border-color: #409eff;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 操作按钮 */
.file-actions {
  display: flex;
  gap: 8px;
}

/* 技术特性 */
.tech-features h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.tech-features ul {
  margin: 0;
  padding-left: 20px;
}

.tech-features li {
  margin-bottom: 6px;
  color: #606266;
  line-height: 1.5;
}

/* 网络监控 */
.network-monitor {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.monitor-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.monitor-item .label {
  color: #606266;
  font-size: 14px;
}

.monitor-item .value {
  color: #303133;
  font-weight: 500;
}
</style>
