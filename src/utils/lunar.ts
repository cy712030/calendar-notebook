import { Solar } from 'lunar-javascript';
import { format } from 'date-fns';

// 24节气名称及描述
const SOLAR_TERMS_DESC: Record<string, string> = {
  '立春': '春暖花开，适宜耕作',
  '雨水': '雨量渐增，利于作物生长',
  '惊蛰': '春雷惊醒蛰虫，万物复苏',
  '春分': '昼夜平分，春意正浓',
  '清明': '天气清朗，适宜踏青扫墓',
  '谷雨': '雨生百谷，春季最后节气',
  '立夏': '夏季开始，气温升高',
  '小满': '麦粒饱满，夏熟作物茂盛',
  '芒种': '麦类收割，稻类播种',
  '夏至': '白昼最长，酷暑将至',
  '小暑': '天气炎热，雷雨频繁',
  '大暑': '一年最热，注意防暑',
  '立秋': '秋季开始，暑去凉来',
  '处暑': '暑气结束，秋高气爽',
  '白露': '露水增多，天气转凉',
  '秋分': '昼夜平分，秋意渐浓',
  '寒露': '气温更低，寒气袭人',
  '霜降': '天气渐冷，出现初霜',
  '立冬': '冬季开始，收藏万物',
  '小雪': '气温降低，开始降雪',
  '大雪': '降雪量增，积雪覆地',
  '冬至': '白昼最短，数九寒天',
  '小寒': '气候寒冷，进入严冬',
  '大寒': '一年最冷，春节将近'
};

// 传统节日名称及描述
const TRADITIONAL_FESTIVALS_DESC: Record<string, string> = {
  '春节': '农历新年，合家团圆，适宜休息',
  '元宵节': '赏花灯，吃元宵，祈求团圆',
  '清明节': '扫墓祭祖，踏青郊游',
  '端午节': '吃粽子，赛龙舟，纪念屈原',
  '七夕节': '牛郎织女相会，中国情人节',
  '中元节': '祭祀先祖，超度亡灵',
  '中秋节': '赏月团圆，品尝月饼',
  '重阳节': '登高远眺，敬老尊贤',
  '腊八节': '喝腊八粥，准备过年',
  '除夕': '辞旧迎新，守岁迎春'
};

/**
 * 获取农历日期信息
 */
export function getLunarInfo(date: Date) {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();

  return {
    lunarDate: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    lunarMonth: lunar.getMonthInChinese(),
    lunarDay: lunar.getDayInChinese(),
    lunarYear: lunar.getYearInChinese(),
    zodiac: lunar.getYearShengXiao(), // 生肖
    yearInGanZhi: lunar.getYearInGanZhi(), // 天干地支
    monthInGanZhi: lunar.getMonthInGanZhi(),
    dayInGanZhi: lunar.getDayInGanZhi(),
  };
}

/**
 * 获取节气信息
 */
export function getSolarTermInfo(date: Date): { name: string; description: string } | null {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();
  const jieQi = lunar.getJieQi();

  if (jieQi && SOLAR_TERMS_DESC[jieQi]) {
    return {
      name: jieQi,
      description: SOLAR_TERMS_DESC[jieQi]
    };
  }

  return null;
}

/**
 * 获取传统节日信息
 */
export function getTraditionalFestival(date: Date): { name: string; description: string } | null {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();
  const festivals = lunar.getFestivals();

  if (festivals && festivals.length > 0) {
    const festivalName = festivals[0];
    if (TRADITIONAL_FESTIVALS_DESC[festivalName]) {
      return {
        name: festivalName,
        description: TRADITIONAL_FESTIVALS_DESC[festivalName]
      };
    }
  }

  // 检查公历节日
  const gregorianFestivals = solar.getFestivals();
  if (gregorianFestivals && gregorianFestivals.length > 0) {
    return {
      name: gregorianFestivals[0],
      description: ''
    };
  }

  return null;
}

/**
 * 获取黄历宜忌信息
 */
export function getAlmanacInfo(date: Date) {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();

  // 获取宜
  const yi = lunar.getDayYi();
  // 获取忌
  const ji = lunar.getDayJi();

  return {
    date: format(date, 'yyyy-MM-dd'),
    suitable: yi,
    avoid: ji,
    auspicious: yi.length > ji.length,
    description: yi.length > ji.length ? '今日诸事皆宜，是个好日子' : '今日需谨慎行事'
  };
}

/**
 * 判断是否为节气日
 */
export function isSolarTermDay(date: Date): boolean {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();
  return !!lunar.getJieQi();
}

/**
 * 判断是否为传统节日
 */
export function isFestivalDay(date: Date): boolean {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();
  const festivals = lunar.getFestivals();
  const gregorianFestivals = solar.getFestivals();

  return (festivals && festivals.length > 0) || (gregorianFestivals && gregorianFestivals.length > 0) || false;
}

/**
 * 格式化农历日期显示
 */
export function formatLunarDate(date: Date): string {
  const lunarInfo = getLunarInfo(date);
  return `农历${lunarInfo.lunarDate}`;
}

/**
 * 获取完整的日历日期信息
 */
export function getFullDateInfo(date: Date) {
  const lunarInfo = getLunarInfo(date);
  const solarTerm = getSolarTermInfo(date);
  const festival = getTraditionalFestival(date);
  const almanac = getAlmanacInfo(date);

  return {
    gregorianDate: date,
    lunarDate: lunarInfo.lunarDate,
    lunarMonth: lunarInfo.lunarMonth,
    lunarDay: lunarInfo.lunarDay,
    lunarYear: lunarInfo.lunarYear,
    zodiac: lunarInfo.zodiac,
    yearInGanZhi: lunarInfo.yearInGanZhi,
    monthInGanZhi: lunarInfo.monthInGanZhi,
    dayInGanZhi: lunarInfo.dayInGanZhi,
    solarTerm,
    festival,
    almanac
  };
}
