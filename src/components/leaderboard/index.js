import React from 'react';
import cn from 'classnames';
import propTypes from 'prop-types';

import style from './index.less';
import { LeaderboardKey, i18n, lan } from '../../unit/const';

const MAX_RECORDS = 10;

const compareRecords = (a, b) => {
  if (a.points !== b.points) {
    return b.points - a.points;
  }
  if (a.lines !== b.lines) {
    return b.lines - a.lines;
  }
  if (a.duration !== b.duration) {
    return a.duration - b.duration;
  }
  return b.date - a.date;
};

const sortLeaderboard = leaderboard => [...leaderboard].sort(compareRecords);

const findInsertIndex = (leaderboard, newRecord) => {
  for (let i = 0; i < leaderboard.length; i++) {
    if (compareRecords(newRecord, leaderboard[i]) < 0) {
      return i;
    }
  }
  return leaderboard.length;
};

const getLeaderboard = () => {
  try {
    const data = localStorage.getItem(LeaderboardKey);
    if (!data) {
      return [];
    }
    const leaderboard = JSON.parse(data);
    return sortLeaderboard(leaderboard);
  } catch (e) {
    return [];
  }
};

const saveLeaderboard = (leaderboard) => {
  try {
    localStorage.setItem(LeaderboardKey, JSON.stringify(leaderboard));
  } catch (e) {
    // 保存失败时静默处理
  }
};

const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const formatDate = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default class Leaderboard extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      leaderboard: getLeaderboard(),
      nickname: '',
      showInput: false,
      newRecordIndex: -1,
    };
    this.handleNicknameChange = this.handleNicknameChange.bind(this);
    this.handleSave = this.handleSave.bind(this);
    this.handleClose = this.handleClose.bind(this);
    this.handleKeyPress = this.handleKeyPress.bind(this);
  }

  componentDidMount() {
    this.checkNewRecord();
  }

  componentWillReceiveProps(nextProps) {
    if (!this.props.visible && nextProps.visible) {
      this.checkNewRecord();
    }
  }

  checkNewRecord() {
    const { points, clearLines, duration } = this.props;
    if (points === 0 && clearLines === 0) {
      return;
    }

    const leaderboard = getLeaderboard();
    const newRecord = {
      points,
      lines: clearLines,
      duration,
      date: Date.now(),
    };

    const insertIndex = findInsertIndex(leaderboard, newRecord);
    if (insertIndex < MAX_RECORDS) {
      this.setState({
        showInput: true,
        newRecordIndex: insertIndex,
      });
    }
  }

  handleNicknameChange(e) {
    this.setState({ nickname: e.target.value });
  }

  handleSave() {
    const { points, clearLines, duration } = this.props;
    const { nickname, leaderboard } = this.state;

    if (!nickname.trim()) {
      return;
    }

    const newRecord = {
      nickname: nickname.trim(),
      points,
      lines: clearLines,
      duration,
      date: Date.now(),
    };

    let newLeaderboard = [...leaderboard];
    const insertIndex = findInsertIndex(newLeaderboard, newRecord);
    newLeaderboard.splice(insertIndex, 0, newRecord);

    if (newLeaderboard.length > MAX_RECORDS) {
      newLeaderboard = newLeaderboard.slice(0, MAX_RECORDS);
    }

    saveLeaderboard(newLeaderboard);
    this.setState({
      leaderboard: newLeaderboard,
      showInput: false,
    });
  }

  handleClose() {
    if (this.props.onClose) {
      this.props.onClose();
    }
  }

  handleKeyPress(e) {
    if (e.key === 'Enter') {
      this.handleSave();
    }
  }

  render() {
    const { visible, points, clearLines, duration } = this.props;
    const { leaderboard, showInput, nickname, newRecordIndex } = this.state;

    if (!visible) {
      return null;
    }

    return (
      <div className={style.leaderboardOverlay}>
        <div className={style.leaderboard}>
          <h2 className={style.title}>{i18n.leaderboard ? i18n.leaderboard[lan] : '本地排行榜'}</h2>

          {showInput && (
            <div className={style.newRecord}>
              <p className={style.newRecordTitle}>
                {i18n.newRecord ? i18n.newRecord[lan] : '🎉 新纪录！'}
              </p>
              <div className={style.currentScore}>
                <span>{i18n.point ? i18n.point[lan] : '得分'}: {points}</span>
                <span>{i18n.cleans ? i18n.cleans[lan] : '行数'}: {clearLines}</span>
                <span>{i18n.duration ? i18n.duration[lan] : '时长'}: {formatDuration(duration)}</span>
              </div>
              <div className={style.nicknameInput}>
                <input
                  type="text"
                  placeholder={i18n.enterNickname ? i18n.enterNickname[lan] : '输入昵称'}
                  value={nickname}
                  onChange={this.handleNicknameChange}
                  onKeyPress={this.handleKeyPress}
                  maxLength={10}
                  autoFocus
                />
                <button
                  className={style.saveBtn}
                  onClick={this.handleSave}
                >
                  {i18n.save ? i18n.save[lan] : '保存'}
                </button>
              </div>
            </div>
          )}

          <div className={style.leaderboardList}>
            {leaderboard.length === 0 ? (
              <p className={style.empty}>
                {i18n.noRecords ? i18n.noRecords[lan] : '暂无记录'}
              </p>
            ) : (
              <table className={style.table}>
                <thead>
                  <tr>
                    <th className={style.rankCol}>#</th>
                    <th className={style.nameCol}>
                      {i18n.nickname ? i18n.nickname[lan] : '昵称'}
                    </th>
                    <th className={style.pointCol}>
                      {i18n.point ? i18n.point[lan] : '得分'}
                    </th>
                    <th className={style.lineCol}>
                      {i18n.cleans ? i18n.cleans[lan] : '行数'}
                    </th>
                    <th className={style.durationCol}>
                      {i18n.duration ? i18n.duration[lan] : '时长'}
                    </th>
                    <th className={style.dateCol}>
                      {i18n.date ? i18n.date[lan] : '日期'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((record, index) => (
                    <tr
                      key={index}
                      className={cn({
                        [style.highlight]: index === newRecordIndex && showInput === false,
                      })}
                    >
                      <td className={style.rankCol}>
                        <span
                          className={cn({
                            [style.rank1]: index === 0,
                            [style.rank2]: index === 1,
                            [style.rank3]: index === 2,
                          })}
                        >
                          {index + 1}
                        </span>
                      </td>
                      <td className={style.nameCol}>{record.nickname}</td>
                      <td className={style.pointCol}>{record.points}</td>
                      <td className={style.lineCol}>{record.lines}</td>
                      <td className={style.durationCol}>{formatDuration(record.duration)}</td>
                      <td className={style.dateCol}>{formatDate(record.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <button
            className={style.closeBtn}
            onClick={this.handleClose}
          >
            {i18n.close ? i18n.close[lan] : '关闭'}
          </button>
        </div>
      </div>
    );
  }
}

Leaderboard.propTypes = {
  visible: propTypes.bool.isRequired,
  points: propTypes.number.isRequired,
  clearLines: propTypes.number.isRequired,
  duration: propTypes.number.isRequired,
  onClose: propTypes.func,
};

Leaderboard.defaultProps = {
  onClose: null,
};
