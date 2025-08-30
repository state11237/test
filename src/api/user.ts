// 用户API服务
export interface User {
  id: number
  name: string
  email: string
  age: number
  department: string
  role: string
  status: 'active' | 'inactive'
  avatar: string
  createTime: string
}

export interface UserCreateRequest {
  name: string
  email: string
  age: number
  department: string
  role: string
}

export interface UserUpdateRequest extends Partial<UserCreateRequest> {
  id: number
}

// 模拟API延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// 模拟用户数据
let users: User[] = [
  {
    id: 1,
    name: '张三',
    email: 'zhangsan@example.com',
    age: 28,
    department: 'IT部门',
    role: 'admin',
    status: 'active',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    createTime: '2023-01-15T08:30:00Z'
  },
  {
    id: 2,
    name: '李四',
    email: 'lisi@example.com',
    age: 25,
    department: '财务部门',
    role: 'editor',
    status: 'active',
    avatar: 'https://cube.elemecdn.com/6/94/4d3ea53c4284b920f7d79b05a5253png.png',
    createTime: '2023-02-20T09:15:00Z'
  },
  {
    id: 3,
    name: '王五',
    email: 'wangwu@example.com',
    age: 30,
    department: '市场部门',
    role: 'user',
    status: 'inactive',
    avatar: 'https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png',
    createTime: '2023-03-10T10:45:00Z'
  }
]

// 🚀 API服务类
export class UserService {
  /**
   * 获取用户列表
   * @param params 查询参数
   */
  static async getUsers(params?: {
    page?: number
    pageSize?: number
    search?: string
    department?: string
  }): Promise<{ data: User[]; total: number }> {
    await delay(500) // 模拟网络延迟
    
    let filteredUsers = [...users]
    
    // 搜索过滤
    if (params?.search) {
      const searchTerm = params.search.toLowerCase()
      filteredUsers = filteredUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        user.department.toLowerCase().includes(searchTerm)
      )
    }
    
    // 部门过滤
    if (params?.department) {
      filteredUsers = filteredUsers.filter(user => user.department === params.department)
    }
    
    const total = filteredUsers.length
    
    // 分页
    if (params?.page && params?.pageSize) {
      const start = (params.page - 1) * params.pageSize
      const end = start + params.pageSize
      filteredUsers = filteredUsers.slice(start, end)
    }
    
    return { data: filteredUsers, total }
  }
  
  /**
   * 创建用户
   * @param userData 用户数据
   */
  static async createUser(userData: UserCreateRequest): Promise<User> {
    await delay(800) // 模拟创建延迟
    
    const newUser: User = {
      id: Date.now(), // 简单的ID生成
      ...userData,
      status: 'active',
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
      createTime: new Date().toISOString()
    }
    
    users.push(newUser)
    return newUser
  }
  
  /**
   * 更新用户
   * @param userData 用户数据
   */
  static async updateUser(userData: UserUpdateRequest): Promise<User> {
    await delay(600) // 模拟更新延迟
    
    const index = users.findIndex(user => user.id === userData.id)
    if (index === -1) {
      throw new Error('用户不存在')
    }
    
    users[index] = { ...users[index], ...userData }
    return users[index]
  }
  
  /**
   * 删除用户
   * @param id 用户ID
   */
  static async deleteUser(id: number): Promise<void> {
    await delay(400) // 模拟删除延迟
    
    const index = users.findIndex(user => user.id === id)
    if (index === -1) {
      throw new Error('用户不存在')
    }
    
    users.splice(index, 1)
  }
  
  /**
   * 批量删除用户
   * @param ids 用户ID数组
   */
  static async batchDeleteUsers(ids: number[]): Promise<void> {
    await delay(800) // 模拟批量删除延迟
    
    users = users.filter(user => !ids.includes(user.id))
  }
  
  /**
   * 切换用户状态
   * @param id 用户ID
   * @param status 新状态
   */
  static async toggleUserStatus(id: number, status: 'active' | 'inactive'): Promise<User> {
    await delay(300)
    
    const index = users.findIndex(user => user.id === id)
    if (index === -1) {
      throw new Error('用户不存在')
    }
    
    users[index].status = status
    return users[index]
  }
}
