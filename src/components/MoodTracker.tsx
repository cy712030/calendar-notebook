import React, { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppStore } from '../store';
import { MoodType } from '../types';
import './MoodTracker.css';

interface MoodTrackerProps {
  date: Date;
}

const MOOD_OPTIONS = [
  { type: MoodType.HAPPY, label: '开心', emoji: '😊', color: '#4caf50' },
  { type: MoodType.SAD, label: '难过', emoji: '😢', color: '#2196f3' },
  { type: MoodType.ANXIOUS, label: '焦虑', emoji: '😰', color: '#ff9800' },
  { type: MoodType.TIRED, label: '疲惫', emoji: '😴', color: '#9e9e9e' },
  { type: MoodType.EXCITED, label: '兴奋', emoji: '🤩', color: '#e91e63' },
  { type: MoodType.CALM, label: '平静', emoji: '😌', color: '#00bcd4' }
];

const MoodTracker: React.FC<MoodTrackerProps> = ({ date }) => {
  const { moods, addMood, deleteMood } = useAppStore();
  const [note, setNote] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(false);

  const dateStr = format(date, 'yyyy-MM-dd');

  // 获取当天的心情记录
  const todayMood = useMemo(() => {
    return moods.find(mood => mood.date === dateStr);
  }, [moods, dateStr]);

  // 获取本月心情数据用于分析
  const monthMoodData = useMemo(() => {
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    return days.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const mood = moods.find(m => m.date === dayStr);

      return {
        date: format(day, 'MM-dd'),
        mood: mood?.mood,
        value: mood ? getMoodValue(mood.mood) : null
      };
    }).filter(item => item.value !== null);
  }, [moods, date]);

  // 获取心情统计
  const moodStats = useMemo(() => {
    const monthStart = format(startOfMonth(date), 'yyyy-MM-dd');
    const monthEnd = format(endOfMonth(date), 'yyyy-MM-dd');
    const monthMoods = moods.filter(m => m.date >= monthStart && m.date <= monthEnd);

    const stats = MOOD_OPTIONS.map(option => ({
      ...option,
      count: monthMoods.filter(m => m.mood === option.type).length
    }));

    return stats.sort((a, b) => b.count - a.count);
  }, [moods, date]);

  const handleAddMood = async (moodType: MoodType) => {
    if (todayMood) {
      // 如果已有记录，先删除
      await deleteMood(todayMood.id);
    }

    await addMood({
      date: dateStr,
      mood: moodType,
      note: note || undefined
    });

    setNote('');
  };

  const handleDeleteMood = async () => {
    if (todayMood && confirm('确定要删除这条心情记录吗？')) {
      await deleteMood(todayMood.id);
      setNote('');
    }
  };

  return (
    <div className="mood-tracker">
      <div className="mood-header">
        <h3>{format(date, 'MM月dd日')} 的心情</h3>
        <button
          className="analysis-button"
          onClick={() => setShowAnalysis(!showAnalysis)}
        >
          {showAnalysis ? '📝 记录' : '📊 分析'}
        </button>
      </div>

      {!showAnalysis ? (
        <>
          {/* 心情选择器 */}
          <div className="mood-selector">
            <p className="mood-question">今天的心情怎么样？</p>
            <div className="mood-options">
              {MOOD_OPTIONS.map(option => (
                <button
                  key={option.type}
                  className={`mood-option ${todayMood?.mood === option.type ? 'selected' : ''}`}
                  style={{ borderColor: todayMood?.mood === option.type ? option.color : 'transparent' }}
                  onClick={() => handleAddMood(option.type)}
                  title={option.label}
                >
                  <span className="mood-emoji">{option.emoji}</span>
                  <span className="mood-label">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 心情备注 */}
          <div className="mood-note">
            <textarea
              placeholder="记录一下今天发生了什么..."
              value={todayMood?.note || note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
            {todayMood && (
              <button className="delete-mood-button" onClick={handleDeleteMood}>
                删除记录
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          {/* 心情分析 */}
          <div className="mood-analysis">
            <h4>本月心情趋势</h4>
            {monthMoodData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={monthMoodData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#1976d2"
                    strokeWidth={2}
                    dot={{ fill: '#1976d2', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="no-data">本月还没有心情记录</p>
            )}
          </div>

          {/* 心情统计 */}
          <div className="mood-stats">
            <h4>心情分布</h4>
            <div className="stats-list">
              {moodStats.map(stat => (
                <div key={stat.type} className="stat-item">
                  <span className="stat-emoji">{stat.emoji}</span>
                  <span className="stat-label">{stat.label}</span>
                  <div className="stat-bar">
                    <div
                      className="stat-fill"
                      style={{
                        width: `${(stat.count / Math.max(...moodStats.map(s => s.count), 1)) * 100}%`,
                        background: stat.color
                      }}
                    />
                  </div>
                  <span className="stat-count">{stat.count}天</span>
                </div>
              ))}
            </div>
          </div>

          {/* 心情建议 */}
          <div className="mood-insights">
            <h4>心情洞察</h4>
            <div className="insights-content">
              {getMoodInsights(moodStats)}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// 心情数值映射（用于图表）
function getMoodValue(mood: MoodType): number {
  const values: Record<MoodType, number> = {
    [MoodType.HAPPY]: 5,
    [MoodType.EXCITED]: 4,
    [MoodType.CALM]: 3,
    [MoodType.TIRED]: 2,
    [MoodType.ANXIOUS]: 1,
    [MoodType.SAD]: 0
  };
  return values[mood] || 3;
}

// 自定义Tooltip组件
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const moodOption = MOOD_OPTIONS.find(opt => opt.type === data.mood);

    return (
      <div className="custom-tooltip">
        <p className="tooltip-date">{data.date}</p>
        {moodOption && (
          <p className="tooltip-mood">
            {moodOption.emoji} {moodOption.label}
          </p>
        )}
      </div>
    );
  }
  return null;
};

// 生成心情洞察
function getMoodInsights(stats: any[]): string {
  if (stats.every(s => s.count === 0)) {
    return '本月还没有足够的数据来分析您的心情趋势。持续记录可以帮助您更好地了解自己的情绪变化。';
  }

  const topMood = stats[0];
  const totalDays = stats.reduce((sum, s) => sum + s.count, 0);
  const positiveCount = stats
    .filter(s => [MoodType.HAPPY, MoodType.EXCITED, MoodType.CALM].includes(s.type))
    .reduce((sum, s) => sum + s.count, 0);

  const positiveRatio = (positiveCount / totalDays) * 100;

  let insight = `本月您记录了 ${totalDays} 天的心情。`;

  if (positiveRatio >= 70) {
    insight += ` 太棒了！您有 ${positiveRatio.toFixed(0)}% 的时间保持积极的心情。继续保持这种状态！`;
  } else if (positiveRatio >= 50) {
    insight += ` 您有 ${positiveRatio.toFixed(0)}% 的时间心情不错，整体状态良好。`;
  } else {
    insight += ` 看起来这段时间有些挑战，但请记住，每一天都是新的开始。`;
  }

  insight += ` 最常见的心情是${topMood.emoji}${topMood.label}，出现了 ${topMood.count} 次。`;

  return insight;
}

export default MoodTracker;
