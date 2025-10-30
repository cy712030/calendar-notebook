import localforage from 'localforage';
import type { Task, MoodRecord, UserSettings, ThemeSettings } from '../types';

// 初始化存储
const tasksStore = localforage.createInstance({
  name: 'calendar-notebook',
  storeName: 'tasks'
});

const moodsStore = localforage.createInstance({
  name: 'calendar-notebook',
  storeName: 'moods'
});

const settingsStore = localforage.createInstance({
  name: 'calendar-notebook',
  storeName: 'settings'
});

// 默认主题设置
const defaultTheme: ThemeSettings = {
  mode: 'light',
  primaryColor: '#1976d2',
  accentColor: '#ff4081'
};

// 默认用户设置
const defaultSettings: UserSettings = {
  theme: defaultTheme,
  customHolidays: [],
  notificationsEnabled: true,
  language: 'zh-CN'
};

// 任务相关操作
export const taskStorage = {
  async getAll(): Promise<Task[]> {
    const tasks: Task[] = [];
    await tasksStore.iterate((value: Task) => {
      tasks.push(value);
    });
    return tasks;
  },

  async getByDate(date: string): Promise<Task[]> {
    const allTasks = await this.getAll();
    return allTasks.filter(task => task.date === date);
  },

  async save(task: Task): Promise<Task> {
    await tasksStore.setItem(task.id, task);
    return task;
  },

  async update(task: Task): Promise<Task> {
    const updated = { ...task, updatedAt: new Date().toISOString() };
    await tasksStore.setItem(task.id, updated);
    return updated;
  },

  async delete(id: string): Promise<void> {
    await tasksStore.removeItem(id);
  },

  async clear(): Promise<void> {
    await tasksStore.clear();
  }
};

// 心情记录相关操作
export const moodStorage = {
  async getAll(): Promise<MoodRecord[]> {
    const moods: MoodRecord[] = [];
    await moodsStore.iterate((value: MoodRecord) => {
      moods.push(value);
    });
    return moods;
  },

  async getByDate(date: string): Promise<MoodRecord | null> {
    const allMoods = await this.getAll();
    return allMoods.find(mood => mood.date === date) || null;
  },

  async getByDateRange(startDate: string, endDate: string): Promise<MoodRecord[]> {
    const allMoods = await this.getAll();
    return allMoods.filter(mood => mood.date >= startDate && mood.date <= endDate);
  },

  async save(mood: MoodRecord): Promise<MoodRecord> {
    await moodsStore.setItem(mood.id, mood);
    return mood;
  },

  async delete(id: string): Promise<void> {
    await moodsStore.removeItem(id);
  },

  async clear(): Promise<void> {
    await moodsStore.clear();
  }
};

// 用户设置相关操作
export const settingsStorage = {
  async get(): Promise<UserSettings> {
    const settings = await settingsStore.getItem<UserSettings>('user-settings');
    return settings || defaultSettings;
  },

  async save(settings: UserSettings): Promise<UserSettings> {
    await settingsStore.setItem('user-settings', settings);
    return settings;
  },

  async updateTheme(theme: ThemeSettings): Promise<UserSettings> {
    const settings = await this.get();
    const updated = { ...settings, theme };
    await this.save(updated);
    return updated;
  },

  async reset(): Promise<UserSettings> {
    await settingsStore.clear();
    return defaultSettings;
  }
};

// 数据同步工具
export const syncData = {
  async exportData() {
    const tasks = await taskStorage.getAll();
    const moods = await moodStorage.getAll();
    const settings = await settingsStorage.get();

    return {
      tasks,
      moods,
      settings,
      exportedAt: new Date().toISOString()
    };
  },

  async importData(data: {
    tasks?: Task[];
    moods?: MoodRecord[];
    settings?: UserSettings;
  }) {
    if (data.tasks) {
      await taskStorage.clear();
      for (const task of data.tasks) {
        await taskStorage.save(task);
      }
    }

    if (data.moods) {
      await moodStorage.clear();
      for (const mood of data.moods) {
        await moodStorage.save(mood);
      }
    }

    if (data.settings) {
      await settingsStorage.save(data.settings);
    }
  },

  async clearAll() {
    await taskStorage.clear();
    await moodStorage.clear();
    await settingsStorage.reset();
  }
};
