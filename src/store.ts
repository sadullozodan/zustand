import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Project {
  id: string
  name: string
  color: string
}

export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  dueDate: string
  projectId: string // 'inbox' or project.id
  createdAt: string
}

interface Toast {
  id: string
  message: string
  type: 'success' | 'info' | 'error'
}

interface TodoState {
  tasks: Task[]
  projects: Project[]
  toasts: Toast[]
  searchQuery: string
  selectedProjectId: string // 'all' | 'inbox' | project.id
  selectedPriority: 'all' | 'low' | 'medium' | 'high'
  selectedStatus: 'all' | 'active' | 'completed'
  sortBy: 'date' | 'priority' | 'title'
  theme: 'light' | 'dark'

  // Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTaskCompletion: (id: string) => void
  
  addProject: (name: string, color: string) => void
  deleteProject: (id: string) => void

  addToast: (message: string, type: Toast['type']) => void
  removeToast: (id: string) => void

  setSearchQuery: (query: string) => void
  setSelectedProjectId: (id: string) => void
  setSelectedPriority: (priority: 'all' | 'low' | 'medium' | 'high') => void
  setSelectedStatus: (status: 'all' | 'active' | 'completed') => void
  setSortBy: (sortBy: 'date' | 'priority' | 'title') => void
  toggleTheme: () => void
}

const defaultProjects: Project[] = [
  { id: 'proj-work', name: 'Work Project', color: '#3b82f6' },
  { id: 'proj-personal', name: 'Personal Life', color: '#a855f7' },
  { id: 'proj-health', name: 'Health & Fitness', color: '#10b981' }
]

const defaultTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Design Dashboard Interface UI',
    description: 'Create clean glassmorphism layout, define colors and HSL variables, and implement interactive SVG statistics charts.',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    projectId: 'proj-work',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Review PRs and merge refactored store',
    description: 'Check typescript compliance, verify store persistence mechanism, and verify responsiveness across mobile viewpoints.',
    completed: false,
    priority: 'medium',
    dueDate: new Date().toISOString().split('T')[0], // Today
    projectId: 'proj-work',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-3',
    title: 'Weekly grocery shopping',
    description: 'Get fresh fruits, almond milk, organic eggs, avocado, and healthy snacks for the upcoming week.',
    completed: true,
    priority: 'low',
    dueDate: new Date().toISOString().split('T')[0],
    projectId: 'proj-personal',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-4',
    title: 'Morning 5km cardiovascular run',
    description: 'Hydrate well, jog around the park at a steady pace, and perform post-run muscle stretching.',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // In 2 days
    projectId: 'proj-health',
    createdAt: new Date().toISOString()
  }
]

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      tasks: defaultTasks,
      projects: defaultProjects,
      toasts: [],
      searchQuery: '',
      selectedProjectId: 'all',
      selectedPriority: 'all',
      selectedStatus: 'all',
      sortBy: 'date',
      theme: 'dark',

      addTask: (taskData) => {
        const newTask: Task = {
          ...taskData,
          id: `task-${Date.now()}`,
          createdAt: new Date().toISOString()
        }
        set((state) => ({
          tasks: [newTask, ...state.tasks]
        }))
        get().addToast(`Task "${taskData.title}" created successfully.`, 'success')
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          )
        }))
        get().addToast('Task updated successfully.', 'success')
      },

      deleteTask: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id)
        }))
        if (task) {
          get().addToast(`Task "${task.title}" deleted.`, 'info')
        }
      },

      toggleTaskCompletion: (id) => {
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id === id) {
              const nextStatus = !task.completed
              setTimeout(() => {
                get().addToast(
                  nextStatus ? `Completed: "${task.title}"` : `Reopened: "${task.title}"`,
                  'info'
                )
              }, 50)
              return { ...task, completed: nextStatus }
            }
            return task
          })
        }))
      },

      addProject: (name, color) => {
        const newProject: Project = {
          id: `proj-${Date.now()}`,
          name,
          color
        }
        set((state) => ({
          projects: [...state.projects, newProject]
        }))
        get().addToast(`Project "${name}" added.`, 'success')
      },

      deleteProject: (id) => {
        const project = get().projects.find((p) => p.id === id)
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          // Re-assign tasks of deleted project to Inbox
          tasks: state.tasks.map((task) =>
            task.projectId === id ? { ...task, projectId: 'inbox' } : task
          ),
          selectedProjectId: state.selectedProjectId === id ? 'all' : state.selectedProjectId
        }))
        if (project) {
          get().addToast(`Project "${project.name}" deleted. Tasks moved to Inbox.`, 'info')
        }
      },

      addToast: (message, type) => {
        const id = `toast-${Date.now()}-${Math.random()}`
        set((state) => ({
          toasts: [...state.toasts, { id, message, type }]
        }))
        setTimeout(() => {
          get().removeToast(id)
        }, 3000)
      },

      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id)
        }))
      },

      setSearchQuery: (query) => set({ searchQuery: query }),
      setSelectedProjectId: (id) => set({ selectedProjectId: id }),
      setSelectedPriority: (priority) => set({ selectedPriority: priority }),
      setSelectedStatus: (status) => set({ selectedStatus: status }),
      setSortBy: (sortBy) => set({ sortBy }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' }))
    }),
    {
      name: 'todo-dashboard-storage',
      // Only persist tasks, projects, and theme
      partialize: (state) => ({
        tasks: state.tasks,
        projects: state.projects,
        theme: state.theme
      })
    }
  )
)
