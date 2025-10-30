import { create } from 'zustand';
import type { Task, MoodRecord, UserSettings } from '../types';
import { TaskStatus } from '../types';
import { taskStorage, moodStorage, settingsStorage } from '../utils/storage';

interface AppState {
  // 数据状态
  tasks: Task[];
  moods: MoodRecord[];
  settings: UserSettings;
  selectedDate: Date;
  loading: boolean;

  // 任务操作
  loadTasks: () => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskStatus: (id: string) => Promise<void>;

  // 心情操作
  loadMoods: () => Promise<void>;
  addMood: (mood: Omit<MoodRecord, 'id' | 'createdAt'>) => Promise<void>;
  deleteMood: (id: string) => Promise<void>;

  // 设置操作
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<UserSettings>) => Promise<void>;

  // 日期操作
  setSelectedDate: (date: Date) => void;

  // 初始化
  initialize: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  tasks: [],
  moods: [],
  settings: {
    theme: { mode: 'light', primaryColor: '#1976d2', accentColor: '#ff4081' },
    customHolidays: [],
    notificationsEnabled: true,
    language: 'zh-CN'
  },
  selectedDate: new Date(),
  loading: false,

  // 加载任务
  loadTasks: async () => {
    try {
      const tasks = await taskStorage.getAll();
      set({ tasks });
    } catch (error) {
      console.error('Failed to load tasks:', error);
    }
  },

  // 添加任务
  addTask: async (taskData) => {
    try {
      const task: Task = {
        ...taskData,
        id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await taskStorage.save(task);
      set(state => ({ tasks: [...state.tasks, task] }));
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  },

  // 更新任务
  updateTask: async (task) => {
    try {
      await taskStorage.update(task);
      set(state => ({
        tasks: state.tasks.map(t => t.id === task.id ? task : t)
      }));
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  },

  // 删除任务
  deleteTask: async (id) => {
    try {
      await taskStorage.delete(id);
      set(state => ({
        tasks: state.tasks.filter(t => t.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  },

  // 切换任务状态
  toggleTaskStatus: async (id) => {
    try {
      const task = get().tasks.find(t => t.id === id);
      if (task) {
        const updatedTask = {
          ...task,
          status: task.status === TaskStatus.COMPLETED ? TaskStatus.PENDING : TaskStatus.COMPLETED,
          updatedAt: new Date().toISOString()
        };
        await taskStorage.update(updatedTask);
        set(state => ({
          tasks: state.tasks.map(t => t.id === id ? updatedTask : t)
        }));
      }
    } catch (error) {
      console.error('Failed to toggle task status:', error);
    }
  },

  // 加载心情记录
  loadMoods: async () => {
    try {
      const moods = await moodStorage.getAll();
      set({ moods });
    } catch (error) {
      console.error('Failed to load moods:', error);
    }
  },

  // 添加心情记录
  addMood: async (moodData) => {
    try {
      const mood: MoodRecord = {
        ...moodData,
        id: `mood-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString()
      };

      await moodStorage.save(mood);
      set(state => ({ moods: [...state.moods, mood] }));
    } catch (error) {
      console.error('Failed to add mood:', error);
    }
  },

  // 删除心情记录
  deleteMood: async (id) => {
    try {
      await moodStorage.delete(id);
      set(state => ({
        moods: state.moods.filter(m => m.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete mood:', error);
    }
  },

  // 加载设置
  loadSettings: async () => {
    try {
      const settings = await settingsStorage.get();
      set({ settings });
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  },

  // 更新设置
  updateSettings: async (newSettings) => {
    try {
      const currentSettings = get().settings;
      const updatedSettings = { ...currentSettings, ...newSettings };
      await settingsStorage.save(updatedSettings);
      set({ settings: updatedSettings });
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  },

  // 设置选中日期
  setSelectedDate: (date) => {
    set({ selectedDate: date });
  },

  // 初始化应用
  initialize: async () => {
    set({ loading: true });
    try {
      await Promise.all([
        get().loadTasks(),
        get().loadMoods(),
        get().loadSettings()
      ]);
    } catch (error) {
      console.error('Failed to initialize app:', error);
    } finally {
      set({ loading: false });
    }
  }
}));
