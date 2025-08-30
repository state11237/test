// 模拟服务端 API 响应

// 扩展 Window 接口
declare global {
  interface Window {
    uploadStorage: {
      chunks: Map<string, Set<number>>
      files: Map<string, any>
    }
  }
}

// 初始化全局存储
if (!window.uploadStorage) {
  window.uploadStorage = {
    chunks: new Map(),
    files: new Map()
  }
}

// 模拟网络延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// 模拟随机网络错误 (5% 概率)
const randomError = () => {
  if (Math.random() < 0.05) {
    throw new Error('Network Error: Connection timeout')
  }
}

// 分片上传 API 模拟
export const uploadChunkAPI = async (formData: FormData, signal?: AbortSignal) => {
  // 检查是否被取消
  if (signal?.aborted) {
    throw new DOMException('Upload aborted', 'AbortError')
  }
  
  await delay(Math.random() * 1000 + 500) // 500-1500ms 延迟
  
  // 在延迟期间检查取消状态
  if (signal?.aborted) {
    throw new DOMException('Upload aborted', 'AbortError')
  }
  
  randomError() // 可能抛出网络错误
  
  const index = parseInt(formData.get('index') as string)
  const hash = formData.get('hash') as string
  const filename = formData.get('filename') as string
  const totalChunks = parseInt(formData.get('totalChunks') as string)
  
  console.log(`⬆️ 开始上传分片: ${filename} - 分片 ${index + 1}/${totalChunks}, hash: ${hash}`)
  
  // 模拟存储分片
  const fileKey = `${filename}_${hash}`
  if (!window.uploadStorage.chunks.has(fileKey)) {
    window.uploadStorage.chunks.set(fileKey, new Set())
    console.log(`📝 创建新的分片集合: ${fileKey}`)
  }
  
  window.uploadStorage.chunks.get(fileKey)!.add(index)
  
  const currentCount = window.uploadStorage.chunks.get(fileKey)!.size
  console.log(`✅ 分片上传成功: ${filename} - 分片 ${index + 1}/${totalChunks}, 当前已上传: ${currentCount}`)
  
  return {
    success: true,
    message: 'Chunk uploaded successfully',
    chunkIndex: index
  }
}

// 检查已上传分片 API 模拟
export const checkChunksAPI = async (data: { filename: string, hash: string, totalChunks: number }) => {
  await delay(300) // 300ms 延迟
  
  const { filename, hash, totalChunks } = data
  const fileKey = `${filename}_${hash}`
  
  const uploadedChunks = window.uploadStorage.chunks.has(fileKey) 
    ? Array.from(window.uploadStorage.chunks.get(fileKey)!)
    : []
  
  console.log(`📋 检查分片状态: ${filename} - 已上传 ${uploadedChunks.length}/${totalChunks} 个分片`)
  
  return {
    success: true,
    uploadedChunks,
    totalChunks
  }
}

// 合并分片 API 模拟
export const mergeChunksAPI = async (data: { filename: string, hash: string, totalChunks: number, size: number }) => {
  await delay(2000) // 2秒延迟模拟合并过程
  
  const { filename, hash, totalChunks, size } = data
  const fileKey = `${filename}_${hash}`
  
  console.log(`🔍 检查合并条件: 文件 ${filename}, key: ${fileKey}`)
  console.log(`📊 需要分片数: ${totalChunks}`)
  
  const uploadedChunks = window.uploadStorage.chunks.get(fileKey)
  const actualChunks = uploadedChunks?.size || 0
  
  console.log(`📊 实际分片数: ${actualChunks}`)
  console.log(`📦 已上传分片: ${uploadedChunks ? Array.from(uploadedChunks).sort((a, b) => a - b) : '无'}`)
  
  if (!uploadedChunks || uploadedChunks.size !== totalChunks) {
    console.error(`❌ 分片不完整: 需要 ${totalChunks} 个，实际 ${actualChunks} 个`)
    throw new Error(`分片不完整: 需要 ${totalChunks} 个，实际 ${actualChunks} 个`)
  }
  
  // 模拟文件存储
  window.uploadStorage.files.set(hash, {
    filename,
    size,
    uploadTime: new Date().toISOString(),
    chunks: totalChunks
  })
  
  // 清理分片临时数据
  window.uploadStorage.chunks.delete(fileKey)
  
  console.log(`🎉 文件合并成功: ${filename} (${(size / 1024 / 1024).toFixed(2)} MB)`)
  
  return {
    success: true,
    message: 'File merged successfully',
    fileUrl: `/uploads/${hash}_${filename}`,
    size
  }
}
