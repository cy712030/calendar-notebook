import React, { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { getFullDateInfo } from '../utils/lunar';
import { useAppStore } from '../store';
import './CalendarView.css';

interface CalendarViewProps {
  onDateClick?: (date: Date) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ onDateClick }) => {
  const { selectedDate, setSelectedDate, tasks, moods } = useAppStore();

  // 获取当前月份的所有日期
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(selectedDate);
    const monthEnd = endOfMonth(selectedDate);

    // 获取日历网格的开始和结束日期（包括前后月份的填充）
    const startDay = monthStart.getDay();
    const endDay = monthEnd.getDay();

    const calendarStart = new Date(monthStart);
    calendarStart.setDate(calendarStart.getDate() - startDay);

    const calendarEnd = new Date(monthEnd);
    calendarEnd.setDate(calendarEnd.getDate() + (6 - endDay));

    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [selectedDate]);

  // 获取每个日期的详细信息
  const getDateInfo = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const lunarInfo = getFullDateInfo(date);
    const dateTasks = tasks.filter(task => task.date === dateStr);
    const dateMood = moods.find(mood => mood.date === dateStr);

    return {
      ...lunarInfo,
      tasks: dateTasks,
      mood: dateMood
    };
  };

  const handlePrevMonth = () => {
    setSelectedDate(subMonths(selectedDate, 1));
  };

  const handleNextMonth = () => {
    setSelectedDate(addMonths(selectedDate, 1));
  };

  const handleToday = () => {
    setSelectedDate(new Date());
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onDateClick?.(date);
  };

  return (
    <div className="calendar-view">
      {/* 日历头部 */}
      <div className="calendar-header">
        <button className="nav-button" onClick={handlePrevMonth}>
          ‹
        </button>
        <div className="calendar-title">
          <h2>{format(selectedDate, 'yyyy年MM月', { locale: zhCN })}</h2>
          <button className="today-button" onClick={handleToday}>
            今天
          </button>
        </div>
        <button className="nav-button" onClick={handleNextMonth}>
          ›
        </button>
      </div>

      {/* 星期标题 */}
      <div className="calendar-weekdays">
        {['日', '一', '二', '三', '四', '五', '六'].map((day, index) => (
          <div key={index} className="weekday">
            {day}
          </div>
        ))}
      </div>

      {/* 日历网格 */}
      <div className="calendar-grid">
        {calendarDays.map((date, index) => {
          const dateInfo = getDateInfo(date);
          const isCurrentMonth = isSameMonth(date, selectedDate);
          const isSelected = isSameDay(date, selectedDate);
          const isTodayDate = isToday(date);
          const hasTasks = dateInfo.tasks.length > 0;
          const hasMood = !!dateInfo.mood;
          const hasFestival = !!dateInfo.festival;
          const hasSolarTerm = !!dateInfo.solarTerm;

          return (
            <div
              key={index}
              className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${
                isSelected ? 'selected' : ''
              } ${isTodayDate ? 'today' : ''}`}
              onClick={() => handleDateClick(date)}
            >
              <div className="day-header">
                <span className="day-number">{format(date, 'd')}</span>
                {isTodayDate && <span className="today-badge">今</span>}
              </div>

              <div className="day-content">
                {/* 农历日期 */}
                <div className="lunar-date">
                  {dateInfo.lunarDay}
                </div>

                {/* 节气 */}
                {hasSolarTerm && dateInfo.solarTerm && (
                  <div className="solar-term" title={dateInfo.solarTerm.description}>
                    {dateInfo.solarTerm.name}
                  </div>
                )}

                {/* 传统节日 */}
                {hasFestival && dateInfo.festival && (
                  <div className="festival" title={dateInfo.festival.description}>
                    {dateInfo.festival.name}
                  </div>
                )}

                {/* 任务指示器 */}
                {hasTasks && (
                  <div className="task-indicator" title={`${dateInfo.tasks.length}个任务`}>
                    <span className="task-count">{dateInfo.tasks.length}</span>
                  </div>
                )}

                {/* 心情指示器 */}
                {hasMood && dateInfo.mood && (
                  <div className="mood-indicator" title={dateInfo.mood.mood}>
                    {getMoodEmoji(dateInfo.mood.mood)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 获取心情表情
function getMoodEmoji(mood: string): string {
  const moodEmojis: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    anxious: '😰',
    tired: '😴',
    excited: '🤩',
    calm: '😌'
  };
  return moodEmojis[mood] || '😊';
}

export default CalendarView;
