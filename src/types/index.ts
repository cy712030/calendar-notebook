export const Priority = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low'
} as const;

export type Priority = typeof Priority[keyof typeof Priority];

export const TaskStatus = {
  PENDING: 'pending',
  COMPLETED: 'completed'
} as const;

export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];

export const MoodType = {
  HAPPY: 'happy',
  SAD: 'sad',
  ANXIOUS: 'anxious',
  TIRED: 'tired',
  EXCITED: 'excited',
  CALM: 'calm'
} as const;

export type MoodType = typeof MoodType[keyof typeof MoodType];

// 任务接口
export interface Task {
  id: string;
  date: string; // YYYY-MM-DD格式
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  reminderTime?: string; // ISO时间字符串
  createdAt: string;
  updatedAt: string;
}

// 心情记录接口
export interface MoodRecord {
  id: string;
  date: string; // YYYY-MM-DD格式
  mood: MoodType;
  note?: string;
  createdAt: string;
}

// 自定义节日接口
export interface CustomHoliday {
  id: string;
  name: string;
  date: string; // MM-DD格式
  description?: string;
  reminder: boolean;
}

// 主题设置接口
export interface ThemeSettings {
  mode: 'light' | 'dark';
  primaryColor: string;
  accentColor: string;
}

// 用户设置接口
export interface UserSettings {
  theme: ThemeSettings;
  customHolidays: CustomHoliday[];
  notificationsEnabled: boolean;
  language: 'zh-CN' | 'en-US';
}

// 日历日期信息接口
export interface CalendarDateInfo {
  gregorianDate: Date;
  lunarDate: string; // 农历日期
  solarTerm?: string; // 节气
  festival?: string; // 传统节日
  customHoliday?: CustomHoliday; // 自定义节日
  tasks: Task[];
  mood?: MoodRecord;
  zodiac?: string; // 生肖
  lunarMonth?: string; // 农历月份
  lunarDay?: string; // 农历日期
}

// 黄历信息接口
export interface AlmanacInfo {
  date: string;
  suitable: string[]; // 宜
  avoid: string[]; // 忌
  auspicious: boolean; // 是否为吉日
  description: string;
}
