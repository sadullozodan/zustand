import { useState, useEffect } from 'react'
import { useTodoStore } from './store'
import type { Task } from './store'

export default function App() {
  const {
    tasks,
    projects,
    toasts,
    searchQuery,
    selectedProjectId,
    selectedPriority,
    selectedStatus,
    sortBy,
    theme,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    addProject,
    deleteProject,
    removeToast,
    setSearchQuery,
    setSelectedProjectId,
    setSelectedPriority,
    setSelectedStatus,
    setSortBy,
    toggleTheme
  } = useTodoStore()

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  // Sidebar Project Form State
  const [showAddProject, setShowAddProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectColor, setNewProjectColor] = useState('#3b82f6')

  // Task Form State
  const [formTitle, setFormTitle] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formProjectId, setFormProjectId] = useState('inbox')
  const [formPriority, setFormPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [formDueDate, setFormDueDate] = useState('')

  // Color options for new projects
  const colorOptions = [
    '#3b82f6', // Blue
    '#a855f7', // Purple
    '#10b981', // Emerald
    '#f97316', // Orange
    '#f43f5e', // Rose
    '#eab308'  // Yellow
  ]

  // Synchronize theme with document class
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Populate task form for editing
  const openModal = (task: Task | null = null) => {
    if (task) {
      setEditingTask(task)
      setFormTitle(task.title)
      setFormDesc(task.description)
      setFormProjectId(task.projectId)
      setFormPriority(task.priority)
      setFormDueDate(task.dueDate)
    } else {
      setEditingTask(null)
      setFormTitle('')
      setFormDesc('')
      setFormProjectId(selectedProjectId === 'all' ? 'inbox' : selectedProjectId)
      setFormPriority('medium')
      setFormDueDate('')
    }
    setIsModalOpen(true)
  }

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim()) return

    const taskData = {
      title: formTitle,
      description: formDesc,
      completed: editingTask ? editingTask.completed : false,
      priority: formPriority,
      dueDate: formDueDate,
      projectId: formProjectId
    }

    if (editingTask) {
      updateTask(editingTask.id, taskData)
    } else {
      addTask(taskData)
    }

    setIsModalOpen(false)
  }

  const handleAddProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProjectName.trim()) return
    addProject(newProjectName.trim(), newProjectColor)
    setNewProjectName('')
    setShowAddProject(false)
  }

  // Get count of active tasks for sidebar items
  const getActiveTaskCount = (projId: string) => {
    if (projId === 'all') return tasks.filter((t) => !t.completed).length
    if (projId === 'inbox') return tasks.filter((t) => !t.completed && t.projectId === 'inbox').length
    return tasks.filter((t) => !t.completed && t.projectId === projId).length
  }

  // Filters & Sorting logic
  const filteredTasks = tasks.filter((task) => {
    if (selectedProjectId === 'inbox' && task.projectId !== 'inbox') return false
    if (selectedProjectId !== 'all' && selectedProjectId !== 'inbox' && task.projectId !== selectedProjectId) return false

    if (selectedStatus === 'active' && task.completed) return false
    if (selectedStatus === 'completed' && !task.completed) return false

    if (selectedPriority !== 'all' && task.priority !== selectedPriority) return false

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase()
      const titleMatch = task.title.toLowerCase().includes(q)
      const descMatch = task.description.toLowerCase().includes(q)
      if (!titleMatch && !descMatch) return false
    }

    return true
  })

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title)
    }
    if (sortBy === 'priority') {
      const weights = { high: 3, medium: 2, low: 1 }
      return weights[b.priority] - weights[a.priority]
    }
    if (sortBy === 'date') {
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    }
    return 0
  })

  // Date Check
  const getOverdueStatus = (task: Task) => {
    if (task.completed || !task.dueDate) return false
    const today = new Date().toISOString().split('T')[0]
    return task.dueDate < today
  }

  // Stats calculation
  const totalTasks = tasks.length
  const completedTasksCount = tasks.filter((t) => t.completed).length
  const activeTasksCount = totalTasks - completedTasksCount
  const completionRate = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0

  // Circular progress calculations
  const r = 24
  const circ = 2 * Math.PI * r
  const strokeDashoffset = circ - (completionRate / 100) * circ

  return (
    <div className="app-container">
      {/* Sidebar Section */}
      <aside className="sidebar">
        <div className="logo-section">
          <div className="logo-icon">Z</div>
          <div className="logo-text">Zustand Todo</div>
        </div>

        <nav className="nav-menu">
          <div className="nav-title">System</div>
          <div
            className={`nav-item ${selectedProjectId === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedProjectId('all')}
          >
            <div className="nav-item-content">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="9" rx="1" />
                <rect x="14" y="3" width="7" height="5" rx="1" />
                <rect x="14" y="12" width="7" height="9" rx="1" />
                <rect x="3" y="16" width="7" height="5" rx="1" />
              </svg>
              <span>All Tasks</span>
            </div>
            <span className="nav-badge">{getActiveTaskCount('all')}</span>
          </div>

          <div
            className={`nav-item ${selectedProjectId === 'inbox' ? 'active' : ''}`}
            onClick={() => setSelectedProjectId('inbox')}
          >
            <div className="nav-item-content">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 12h-6l-2 3h-4l-2-3H2" />
                <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z" />
              </svg>
              <span>Inbox</span>
            </div>
            <span className="nav-badge">{getActiveTaskCount('inbox')}</span>
          </div>
        </nav>

        <div className="nav-menu">
          <div className="projects-header">
            <span className="nav-title">Projects</span>
            <button
              className="btn-add-inline"
              onClick={() => setShowAddProject(!showAddProject)}
              title="Add New Project"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>

          {showAddProject && (
            <form onSubmit={handleAddProjectSubmit} className="project-form">
              <input
                type="text"
                placeholder="Project Name..."
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                autoFocus
              />
              <div className="project-form-row">
                <div className="color-pickers">
                  {colorOptions.map((c) => (
                    <div
                      key={c}
                      className={`color-option ${newProjectColor === c ? 'selected' : ''}`}
                      style={{ backgroundColor: c }}
                      onClick={() => setNewProjectColor(c)}
                    />
                  ))}
                </div>
                <button type="submit">Add</button>
              </div>
            </form>
          )}

          {projects.map((proj) => (
            <div
              key={proj.id}
              className={`project-item ${selectedProjectId === proj.id ? 'active' : ''}`}
              onClick={() => setSelectedProjectId(proj.id)}
            >
              <div className="project-info">
                <div className="project-dot" style={{ backgroundColor: proj.color }} />
                <span className="project-name">{proj.name}</span>
              </div>
              <div className="project-info">
                <span className="nav-badge">{getActiveTaskCount(proj.id)}</span>
                <span
                  className="project-btn-del"
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteProject(proj.id)
                  }}
                  title="Delete Project"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </span>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Dashboard Section */}
      <main className="main-content">
        <header className="dashboard-header">
          <div className="search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search tasks by title or desc..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="header-actions">
            <button className="btn-theme-toggle" onClick={toggleTheme} title="Toggle Dark/Light Mode">
              {theme === 'dark' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.22" x2="19.78" y2="6.64" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
            <button className="btn-create-task" onClick={() => openModal(null)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>New Task</span>
            </button>
          </div>
        </header>

        {/* Statistics Dashboard Panel */}
        <section className="stats-grid">
          <div className="stat-card total">
            <div className="stat-info">
              <span className="stat-label">Total Tasks</span>
              <span className="stat-value">{totalTasks}</span>
            </div>
            <div className="stat-chart-box">
              <svg width="60" height="60" viewBox="0 0 60 60">
                <circle cx="30" cy="30" r="24" fill="none" stroke="hsla(var(--primary) / 0.1)" strokeWidth="6" />
                <circle
                  cx="30"
                  cy="30"
                  r="24"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="6"
                  strokeDasharray={circ}
                  strokeDashoffset={0}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="stat-card active">
            <div className="stat-info">
              <span className="stat-label">Active Tasks</span>
              <span className="stat-value">{activeTasksCount}</span>
            </div>
            <div className="stat-chart-box">
              <svg width="60" height="60" viewBox="0 0 60 60">
                <circle cx="30" cy="30" r="24" fill="none" stroke="hsla(var(--warning) / 0.1)" strokeWidth="6" />
                <circle
                  cx="30"
                  cy="30"
                  r="24"
                  fill="none"
                  stroke="hsl(var(--warning))"
                  strokeWidth="6"
                  strokeDasharray={circ}
                  strokeDashoffset={totalTasks > 0 ? circ - (activeTasksCount / totalTasks) * circ : circ}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="stat-card completed">
            <div className="stat-info">
              <span className="stat-label">Completion Rate</span>
              <span className="stat-value">{completionRate}%</span>
            </div>
            <div className="stat-chart-box">
              <svg width="60" height="60" viewBox="0 0 60 60">
                <circle cx="30" cy="30" r="24" fill="none" stroke="hsla(var(--success) / 0.1)" strokeWidth="6" />
                <circle
                  cx="30"
                  cy="30"
                  r="24"
                  fill="none"
                  stroke="hsl(var(--success))"
                  strokeWidth="6"
                  strokeDasharray={circ}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  transform="rotate(-90 30 30)"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* Visual SVG Project breakdown Chart */}
        <section className="visual-chart-card">
          <span className="chart-title">Project Completion Progress Breakdown</span>
          <div className="chart-wrapper">
            <div className="chart-svg-container">
              {/* Responsive SVG Grid lines + Line/Bar representation */}
              <svg width="100%" height="100%" viewBox="0 0 400 120" preserveAspectRatio="none">
                {/* Horizontal Guide lines */}
                <line x1="40" y1="20" x2="380" y2="20" stroke="hsla(var(--text-muted) / 0.15)" strokeDasharray="4" />
                <line x1="40" y1="55" x2="380" y2="55" stroke="hsla(var(--text-muted) / 0.15)" strokeDasharray="4" />
                <line x1="40" y1="90" x2="380" y2="90" stroke="hsla(var(--text-muted) / 0.15)" strokeDasharray="4" />
                
                {/* Progress Visual Bar */}
                <rect x="40" y="38" width="340" height="16" rx="8" fill="hsla(var(--primary) / 0.08)" />
                <rect
                  x="40"
                  y="38"
                  width={(completionRate / 100) * 340}
                  height="16"
                  rx="8"
                  fill="url(#progress-gradient)"
                />
                
                {/* SVG Definitions */}
                <defs>
                  <linearGradient id="progress-gradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="hsl(var(--success))" />
                  </linearGradient>
                </defs>
                
                {/* Text Labels inside SVG */}
                <text x="40" y="80" fill="hsl(var(--text-muted))" fontSize="11" fontWeight="600">
                  0% Completed
                </text>
                <text x="340" y="80" fill="hsl(var(--text-muted))" fontSize="11" fontWeight="600">
                  100%
                </text>
                <text x="40" y="15" fill="hsl(var(--text-main))" fontSize="12" fontWeight="700">
                  Overall Completion Index
                </text>
              </svg>
            </div>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-label">
                  <span className="legend-color" style={{ backgroundColor: 'hsl(var(--primary))' }} />
                  <span>Total Tasks</span>
                </span>
                <span className="legend-value">{totalTasks}</span>
              </div>
              <div className="legend-item">
                <span className="legend-label">
                  <span className="legend-color" style={{ backgroundColor: 'hsl(var(--success))' }} />
                  <span>Completed Tasks</span>
                </span>
                <span className="legend-value">{completedTasksCount}</span>
              </div>
              <div className="legend-item">
                <span className="legend-label">
                  <span className="legend-color" style={{ backgroundColor: 'hsl(var(--warning))' }} />
                  <span>Pending Items</span>
                </span>
                <span className="legend-value">{activeTasksCount}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Filters and Sorting control bar */}
        <section className="filter-bar">
          <div className="filter-group">
            <button
              className={`filter-btn ${selectedStatus === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${selectedStatus === 'active' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('active')}
            >
              Active
            </button>
            <button
              className={`filter-btn ${selectedStatus === 'completed' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('completed')}
            >
              Completed
            </button>
          </div>

          <div className="filter-group">
            <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', fontWeight: 500 }}>Priority:</span>
            <button
              className={`filter-btn ${selectedPriority === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedPriority('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${selectedPriority === 'high' ? 'active' : ''}`}
              onClick={() => setSelectedPriority('high')}
            >
              High
            </button>
            <button
              className={`filter-btn ${selectedPriority === 'medium' ? 'active' : ''}`}
              onClick={() => setSelectedPriority('medium')}
            >
              Medium
            </button>
            <button
              className={`filter-btn ${selectedPriority === 'low' ? 'active' : ''}`}
              onClick={() => setSelectedPriority('low')}
            >
              Low
            </button>
          </div>

          <div className="filter-group">
            <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', fontWeight: 500 }}>Sort by:</span>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'priority' | 'title')}
            >
              <option value="date">Due Date</option>
              <option value="priority">Priority</option>
              <option value="title">Alphabetical</option>
            </select>
          </div>
        </section>

        {/* Tasks Container */}
        <section className="tasks-container">
          {sortedTasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📂</span>
              <h3 className="empty-title">No tasks found</h3>
              <p className="empty-desc">
                There are no tasks that match your search filters. Try updating your filters or add a new task.
              </p>
              <button className="btn-create-task" onClick={() => openModal(null)}>
                Add First Task
              </button>
            </div>
          ) : (
            sortedTasks.map((task) => {
              const project = projects.find((p) => p.id === task.projectId)
              const overdue = getOverdueStatus(task)
              return (
                <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                  {/* Left Priority Bar indicator */}
                  <div className={`task-priority-indicator ${task.priority}`} />

                  {/* Custom Checkbox */}
                  <div className="checkbox-container">
                    <div
                      className={`custom-checkbox ${task.completed ? 'checked' : ''}`}
                      onClick={() => toggleTaskCompletion(task.id)}
                    >
                      {task.completed && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M20 6L9 17l-5-5" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                  </div>

                  {/* Task details */}
                  <div className="task-details">
                    <h4 className="task-title" title={task.title}>
                      {task.title}
                    </h4>
                    {task.description && <p className="task-desc">{task.description}</p>}

                    <div className="task-meta">
                      {/* Project Tag */}
                      <span className="task-badge project">
                        <span
                          className="project-dot"
                          style={{
                            backgroundColor: project ? project.color : '#6b7280',
                            width: '8px',
                            height: '8px'
                          }}
                        />
                        <span>{project ? project.name : 'Inbox'}</span>
                      </span>

                      {/* Priority Tag */}
                      <span className={`task-badge priority-${task.priority}`}>
                        {task.priority.toUpperCase()}
                      </span>

                      {/* Due Date Indicator */}
                      {task.dueDate && (
                        <span className={`task-date ${overdue ? 'overdue' : ''}`}>
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          <span>
                            {task.dueDate} {overdue ? '(Overdue)' : ''}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Task Action items */}
                  <div className="task-actions">
                    <button className="btn-icon" onClick={() => openModal(task)} title="Edit Task">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button className="btn-icon delete" onClick={() => deleteTask(task.id)} title="Delete Task">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        <line x1="10" y1="11" x2="10" y2="17" />
                        <line x1="14" y1="11" x2="14" y2="17" />
                      </svg>
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </section>
      </main>

      {/* Task Creation & Editing Modal Dialog */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editingTask ? 'Edit Task Info' : 'Create New Task'}</h3>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleTaskSubmit} className="modal-form">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  placeholder="e.g., Finalize project specifications"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe your goals and checklist details..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Assign to Project</label>
                  <select value={formProjectId} onChange={(e) => setFormProjectId(e.target.value)}>
                    <option value="inbox">Inbox (No project)</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Priority Level</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as 'low' | 'medium' | 'high')}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Due Date</label>
                <input type="date" value={formDueDate} onChange={(e) => setFormDueDate(e.target.value)} />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Notification Toasts */}
      <div className="toasts-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <span className="toast-message">{toast.message}</span>
            <span className="toast-close" onClick={() => removeToast(toast.id)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
