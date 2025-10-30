import { useEffect, useState } from 'react';
import { useAppStore } from './store';
import { TaskStatus } from './types';
import CalendarView from './components/CalendarView';
import TaskManager from './components/TaskManager';
import MoodTracker from './components/MoodTracker';
import AlmanacView from './components/AlmanacView';
import VoiceInput from './components/VoiceInput';
import { requestNotificationPermission, scheduleAllReminders } from './utils/notifications';
import './App.css';

type ViewMode = 'calendar' | 'almanac';

function App() {
  const { selectedDate, initialize, addTask, tasks, settings, updateSettings } = useAppStore();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [showVoiceInput, setShowVoiceInput] = useState(false);

  useEffect(() => {
    // 初始化应用
    initialize();

    // 请求通知权限
    requestNotificationPermission();
  }, [initialize]);

  useEffect(() => {
    // 设置任务提醒
    if (tasks.length > 0) {
      scheduleAllReminders(tasks);
    }
  }, [tasks]);

  // 应用主题
  useEffect(() => {
    const root = document.documentElement;
    const theme = settings.theme;

    if (theme.mode === 'dark') {
      root.classList.add('dark-theme');
    } else {
      root.classList.remove('dark-theme');
    }

    root.style.setProperty('--primary-color', theme.primaryColor);
    root.style.setProperty('--accent-color', theme.accentColor);
  }, [settings.theme]);

  const handleVoiceResult = (text: string) => {
    console.log('Voice input:', text);
  };

  const handleVoiceParsed = async (parsed: any) => {
    if (parsed && parsed.title) {
      const confirmed = window.confirm(
        `确认添加任务？\n\n标题: ${parsed.title}\n日期: ${parsed.date}\n${parsed.time ? `时间: ${parsed.time}\n` : ''}${parsed.priority ? `优先级: ${parsed.priority}` : ''}`
      );

      if (confirmed) {
        await addTask({
          date: parsed.date,
          title: parsed.title,
          priority: parsed.priority || 'medium',
          status: TaskStatus.PENDING,
          reminderTime: parsed.time ? `${parsed.date} ${parsed.time}:00` : undefined
        });
        setShowVoiceInput(false);
      }
    }
  };

  const toggleTheme = () => {
    const newMode = settings.theme.mode === 'light' ? 'dark' : 'light';
    updateSettings({
      theme: { ...settings.theme, mode: newMode }
    });
  };

  return (
    <div className="app">
      {/* 顶部导航栏 */}
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">📅 日历记事本</h1>
          <div className="header-actions">
            <button
              className={`view-toggle ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              📅 日历
            </button>
            <button
              className={`view-toggle ${viewMode === 'almanac' ? 'active' : ''}`}
              onClick={() => setViewMode('almanac')}
            >
              📜 黄历
            </button>
            <button className="theme-toggle" onClick={toggleTheme} title="切换主题">
              {settings.theme.mode === 'light' ? '🌙' : '☀️'}
            </button>
            <button
              className="voice-toggle"
              onClick={() => setShowVoiceInput(!showVoiceInput)}
              title="语音输入"
            >
              🎤
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="app-main">
        <div className="main-container">
          {viewMode === 'calendar' ? (
            <>
              {/* 左侧：日历视图 */}
              <div className="calendar-section">
                <CalendarView />
              </div>

              {/* 右侧：任务和心情 */}
              <div className="sidebar-section">
                {/* 语音输入面板 */}
                {showVoiceInput && (
                  <div className="voice-panel">
                    <div className="panel-header">
                      <h3>语音输入</h3>
                      <button
                        className="close-button"
                        onClick={() => setShowVoiceInput(false)}
                      >
                        ✕
                      </button>
                    </div>
                    <VoiceInput
                      onResult={handleVoiceResult}
                      onParsed={handleVoiceParsed}
                    />
                  </div>
                )}

                {/* 任务管理 */}
                <div className="panel">
                  <TaskManager date={selectedDate} />
                </div>

                {/* 心情追踪 */}
                <div className="panel">
                  <MoodTracker date={selectedDate} />
                </div>
              </div>
            </>
          ) : (
            /* 黄历视图 */
            <div className="almanac-section">
              <AlmanacView date={selectedDate} />
            </div>
          )}
        </div>
      </main>

      {/* 底部信息 */}
      <footer className="app-footer">
        <p>
          万年历记事本 - 支持农历、节气、黄历查询 | 数据已自动保存到本地
        </p>
      </footer>
    </div>
  );
}

export default App;
