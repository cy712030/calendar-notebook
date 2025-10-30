import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { useAppStore } from '../store';
import type { Task } from '../types';
import { Priority, TaskStatus } from '../types';
import { smartParse } from '../utils/nlp';
import './TaskManager.css';

interface TaskManagerProps {
  date: Date;
}

const TaskManager: React.FC<TaskManagerProps> = ({ date }) => {
  const { tasks, addTask, updateTask, deleteTask, toggleTaskStatus } = useAppStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskInput, setNewTaskInput] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const dateStr = format(date, 'yyyy-MM-dd');

  // 筛选当天的任务
  const dayTasks = useMemo(() => {
    return tasks.filter(task => task.date === dateStr).sort((a, b) => {
      // 按优先级和状态排序
      const priorityOrder = { [Priority.HIGH]: 0, [Priority.MEDIUM]: 1, [Priority.LOW]: 2 };
      const statusOrder = { [TaskStatus.PENDING]: 0, [TaskStatus.COMPLETED]: 1 };

      if (a.status !== b.status) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [tasks, dateStr]);

  const handleAddTask = async () => {
    if (!newTaskInput.trim()) return;

    // 尝试智能解析输入
    const parsed = smartParse(newTaskInput);

    if (parsed && parsed.title) {
      await addTask({
        date: parsed.date || dateStr,
        title: parsed.title,
        priority: parsed.priority || Priority.MEDIUM,
        status: TaskStatus.PENDING,
        reminderTime: parsed.time
          ? `${parsed.date} ${parsed.time}:00`
          : undefined
      });
    } else {
      // 直接添加
      await addTask({
        date: dateStr,
        title: newTaskInput,
        priority: Priority.MEDIUM,
        status: TaskStatus.PENDING
      });
    }

    setNewTaskInput('');
    setIsAdding(false);
  };

  const handleUpdateTask = async (task: Task) => {
    await updateTask(task);
    setEditingTask(null);
  };

  const handleDeleteTask = async (id: string) => {
    if (confirm('确定要删除这个任务吗？')) {
      await deleteTask(id);
    }
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.HIGH:
        return '#f44336';
      case Priority.MEDIUM:
        return '#ff9800';
      case Priority.LOW:
        return '#4caf50';
      default:
        return '#9e9e9e';
    }
  };

  const getPriorityLabel = (priority: Priority) => {
    switch (priority) {
      case Priority.HIGH:
        return '高';
      case Priority.MEDIUM:
        return '中';
      case Priority.LOW:
        return '低';
      default:
        return '中';
    }
  };

  return (
    <div className="task-manager">
      <div className="task-header">
        <h3>{format(date, 'MM月dd日')} 的任务</h3>
        <button className="add-button" onClick={() => setIsAdding(true)}>
          + 添加任务
        </button>
      </div>

      {/* 添加任务表单 */}
      {isAdding && (
        <div className="task-form">
          <input
            type="text"
            className="task-input"
            placeholder="输入任务，例如：明天下午3点开会（高优先级）"
            value={newTaskInput}
            onChange={(e) => setNewTaskInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
            autoFocus
          />
          <div className="form-actions">
            <button className="save-button" onClick={handleAddTask}>
              保存
            </button>
            <button className="cancel-button" onClick={() => {
              setIsAdding(false);
              setNewTaskInput('');
            }}>
              取消
            </button>
          </div>
          <div className="hint-text">
            💡 提示：可以使用自然语言，如"明天下午3点开会"、"后天提交报告（紧急）"
          </div>
        </div>
      )}

      {/* 任务列表 */}
      <div className="task-list">
        {dayTasks.length === 0 ? (
          <div className="empty-state">
            <p>今天还没有任务</p>
            <button className="add-first-button" onClick={() => setIsAdding(true)}>
              添加第一个任务
            </button>
          </div>
        ) : (
          dayTasks.map(task => (
            <div
              key={task.id}
              className={`task-item ${task.status === TaskStatus.COMPLETED ? 'completed' : ''}`}
            >
              <div className="task-checkbox">
                <input
                  type="checkbox"
                  checked={task.status === TaskStatus.COMPLETED}
                  onChange={() => toggleTaskStatus(task.id)}
                />
              </div>

              <div className="task-content">
                <div className="task-title">{task.title}</div>
                {task.description && (
                  <div className="task-description">{task.description}</div>
                )}
                {task.reminderTime && (
                  <div className="task-reminder">
                    ⏰ {format(new Date(task.reminderTime), 'HH:mm')}
                  </div>
                )}
              </div>

              <div className="task-priority" style={{ background: getPriorityColor(task.priority) }}>
                {getPriorityLabel(task.priority)}
              </div>

              <div className="task-actions">
                <button
                  className="edit-button"
                  onClick={() => setEditingTask(task)}
                  title="编辑"
                >
                  ✏️
                </button>
                <button
                  className="delete-button"
                  onClick={() => handleDeleteTask(task.id)}
                  title="删除"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 编辑任务对话框 */}
      {editingTask && (
        <div className="modal-overlay" onClick={() => setEditingTask(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>编辑任务</h3>
            <div className="edit-form">
              <label>
                任务标题
                <input
                  type="text"
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                />
              </label>
              <label>
                描述
                <textarea
                  value={editingTask.description || ''}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                  rows={3}
                />
              </label>
              <label>
                优先级
                <select
                  value={editingTask.priority}
                  onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value as Priority })}
                >
                  <option value={Priority.HIGH}>高</option>
                  <option value={Priority.MEDIUM}>中</option>
                  <option value={Priority.LOW}>低</option>
                </select>
              </label>
              <label>
                提醒时间
                <input
                  type="datetime-local"
                  value={editingTask.reminderTime ? format(new Date(editingTask.reminderTime), "yyyy-MM-dd'T'HH:mm") : ''}
                  onChange={(e) => setEditingTask({
                    ...editingTask,
                    reminderTime: e.target.value ? new Date(e.target.value).toISOString() : undefined
                  })}
                />
              </label>
              <div className="modal-actions">
                <button className="save-button" onClick={() => handleUpdateTask(editingTask)}>
                  保存
                </button>
                <button className="cancel-button" onClick={() => setEditingTask(null)}>
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManager;
