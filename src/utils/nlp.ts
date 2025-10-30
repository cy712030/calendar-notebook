import * as chrono from 'chrono-node';
import { format, addDays } from 'date-fns';
import { Priority } from '../types';

export interface ParsedTaskInput {
  title: string;
  date: string;
  time?: string;
  priority?: Priority;
}

/**
 * 解析自然语言输入，提取任务信息
 */
export function parseNaturalLanguage(input: string): ParsedTaskInput | null {
  // 使用 chrono 解析日期时间
  const results = chrono.parse(input, new Date(), { forwardDate: true });

  if (results.length === 0) {
    return null;
  }

  const parsed = results[0];
  const date = parsed.start.date();

  // 提取任务标题（去除时间相关的文本）
  let title = input;
  if (parsed.text) {
    title = input.replace(parsed.text, '').trim();
  }

  // 检测优先级关键词
  let priority: Priority | undefined;
  if (/紧急|重要|高优先级/i.test(input)) {
    priority = Priority.HIGH;
  } else if (/普通|中等/i.test(input)) {
    priority = Priority.MEDIUM;
  } else if (/低优先级|不急/i.test(input)) {
    priority = Priority.LOW;
  }

  // 移除优先级关键词
  title = title.replace(/(紧急|重要|高优先级|普通|中等|低优先级|不急)/g, '').trim();

  return {
    title,
    date: format(date, 'yyyy-MM-dd'),
    time: parsed.start.get('hour') !== undefined ? format(date, 'HH:mm') : undefined,
    priority
  };
}

/**
 * 处理常见的中文时间表达
 */
export function parseChineseTime(input: string): ParsedTaskInput | null {
  let date = new Date();
  let time: string | undefined;
  let title = input;

  // 识别相对日期
  if (/今天|今日/.test(input)) {
    date = new Date();
    title = input.replace(/今天|今日/, '').trim();
  } else if (/明天|明日/.test(input)) {
    date = addDays(new Date(), 1);
    title = input.replace(/明天|明日/, '').trim();
  } else if (/后天/.test(input)) {
    date = addDays(new Date(), 2);
    title = input.replace(/后天/, '').trim();
  } else if (/大后天/.test(input)) {
    date = addDays(new Date(), 3);
    title = input.replace(/大后天/, '').trim();
  }

  // 识别时间点
  const timePatterns = [
    { pattern: /早上|早晨|上午(\d{1,2})点?/, hour: 9 },
    { pattern: /中午(\d{1,2})点?/, hour: 12 },
    { pattern: /下午(\d{1,2})点?/, hour: 14 },
    { pattern: /晚上|傍晚(\d{1,2})点?/, hour: 19 },
    { pattern: /(\d{1,2})[点:：](\d{2})?/, hour: 0 }
  ];

  for (const { pattern, hour: defaultHour } of timePatterns) {
    const match = title.match(pattern);
    if (match) {
      let hour = parseInt(match[1] || String(defaultHour));
      const minute = match[2] ? parseInt(match[2]) : 0;

      // 处理12小时制
      if (pattern.source.includes('下午') && hour < 12) {
        hour += 12;
      }

      date.setHours(hour, minute, 0, 0);
      time = format(date, 'HH:mm');
      title = title.replace(match[0], '').trim();
      break;
    }
  }

  // 检测优先级
  let priority: Priority | undefined;
  if (/紧急|重要|高优先级/.test(title)) {
    priority = Priority.HIGH;
    title = title.replace(/(紧急|重要|高优先级)/g, '').trim();
  } else if (/普通|中等/.test(title)) {
    priority = Priority.MEDIUM;
    title = title.replace(/(普通|中等)/g, '').trim();
  } else if (/低优先级|不急/.test(title)) {
    priority = Priority.LOW;
    title = title.replace(/(低优先级|不急)/g, '').trim();
  }

  if (!title) {
    return null;
  }

  return {
    title,
    date: format(date, 'yyyy-MM-dd'),
    time,
    priority
  };
}

/**
 * 智能解析用户输入
 */
export function smartParse(input: string): ParsedTaskInput | null {
  // 先尝试中文时间解析
  const chineseResult = parseChineseTime(input);
  if (chineseResult && chineseResult.title) {
    return chineseResult;
  }

  // 再尝试通用自然语言解析
  const nlpResult = parseNaturalLanguage(input);
  if (nlpResult && nlpResult.title) {
    return nlpResult;
  }

  return null;
}

/**
 * 格式化任务提示
 */
export function formatTaskSuggestion(parsed: ParsedTaskInput): string {
  const parts: string[] = [];

  parts.push(`任务: ${parsed.title}`);
  parts.push(`日期: ${parsed.date}`);

  if (parsed.time) {
    parts.push(`时间: ${parsed.time}`);
  }

  if (parsed.priority) {
    const priorityText = {
      [Priority.HIGH]: '高',
      [Priority.MEDIUM]: '中',
      [Priority.LOW]: '低'
    };
    parts.push(`优先级: ${priorityText[parsed.priority]}`);
  }

  return parts.join('\n');
}
