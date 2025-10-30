import React, { useMemo } from 'react';
import { format } from 'date-fns';
import { getAlmanacInfo, getFullDateInfo } from '../utils/lunar';
import './AlmanacView.css';

interface AlmanacViewProps {
  date: Date;
}

const AlmanacView: React.FC<AlmanacViewProps> = ({ date }) => {
  const dateInfo = useMemo(() => getFullDateInfo(date), [date]);
  const almanacInfo = useMemo(() => getAlmanacInfo(date), [date]);

  return (
    <div className="almanac-view">
      <div className="almanac-header">
        <h3>黄历查询</h3>
        <p className="almanac-date">{format(date, 'yyyy年MM月dd日')}</p>
      </div>

      {/* 日期信息卡片 */}
      <div className="date-info-card">
        <div className="info-row">
          <span className="info-label">农历</span>
          <span className="info-value">{dateInfo.lunarYear} {dateInfo.lunarDate}</span>
        </div>
        <div className="info-row">
          <span className="info-label">生肖</span>
          <span className="info-value">{dateInfo.zodiac}年</span>
        </div>
        <div className="info-row">
          <span className="info-label">天干地支</span>
          <span className="info-value">
            {dateInfo.yearInGanZhi}年 {dateInfo.monthInGanZhi}月 {dateInfo.dayInGanZhi}日
          </span>
        </div>
        {dateInfo.solarTerm && (
          <div className="info-row highlight">
            <span className="info-label">节气</span>
            <span className="info-value">
              {dateInfo.solarTerm.name}
              <small className="info-desc">{dateInfo.solarTerm.description}</small>
            </span>
          </div>
        )}
        {dateInfo.festival && (
          <div className="info-row highlight">
            <span className="info-label">节日</span>
            <span className="info-value">
              {dateInfo.festival.name}
              {dateInfo.festival.description && (
                <small className="info-desc">{dateInfo.festival.description}</small>
              )}
            </span>
          </div>
        )}
      </div>

      {/* 吉凶指数 */}
      <div className="auspicious-indicator">
        <div className={`indicator-badge ${almanacInfo.auspicious ? 'auspicious' : 'inauspicious'}`}>
          {almanacInfo.auspicious ? '✨ 吉日' : '⚠️ 需谨慎'}
        </div>
        <p className="indicator-desc">{almanacInfo.description}</p>
      </div>

      {/* 宜忌事项 */}
      <div className="almanac-details">
        <div className="almanac-section suitable">
          <h4>
            <span className="section-icon">✅</span>
            宜
          </h4>
          <div className="items-grid">
            {almanacInfo.suitable.length > 0 ? (
              almanacInfo.suitable.map((item, index) => (
                <div key={index} className="item-chip suitable-chip">
                  {item}
                </div>
              ))
            ) : (
              <p className="no-items">诸事不宜</p>
            )}
          </div>
        </div>

        <div className="almanac-section avoid">
          <h4>
            <span className="section-icon">🚫</span>
            忌
          </h4>
          <div className="items-grid">
            {almanacInfo.avoid.length > 0 ? (
              almanacInfo.avoid.map((item, index) => (
                <div key={index} className="item-chip avoid-chip">
                  {item}
                </div>
              ))
            ) : (
              <p className="no-items">百无禁忌</p>
            )}
          </div>
        </div>
      </div>

      {/* 说明 */}
      <div className="almanac-note">
        <p>
          �� 黄历宜忌仅供参考，具体安排请根据实际情况决定。
        </p>
      </div>
    </div>
  );
};

export default AlmanacView;
