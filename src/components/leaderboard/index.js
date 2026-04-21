import React from 'react';
import cn from 'classnames';
import propTypes from 'prop-types';

import style from './index.less';
import useLeaderboard from '../../unit/useLeaderboard';

const lb = useLeaderboard();

export default class Leaderboard extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      leaderboard: lb.getLeaderboard(),
      nickname: '',
      showInput: false,
      newRecordIndex: -1,
      sortBy: lb.SORT_BY_POINTS,
      showConfirm: false,
    };
    this.handleNicknameChange = this.handleNicknameChange.bind(this);
    this.handleSave = this.handleSave.bind(this);
    this.handleClose = this.handleClose.bind(this);
    this.handleKeyPress = this.handleKeyPress.bind(this);
    this.handleSortChange = this.handleSortChange.bind(this);
    this.handleClear = this.handleClear.bind(this);
    this.handleConfirmClear = this.handleConfirmClear.bind(this);
    this.handleCancelClear = this.handleCancelClear.bind(this);
  }

  componentDidMount() {
    if (!this.props.isMenuMode) {
      this.checkNewRecord();
    }
  }

  componentWillReceiveProps(nextProps) {
    if (!this.props.visible && nextProps.visible) {
      if (nextProps.isMenuMode) {
        this.setState({
          leaderboard: lb.sortLeaderboard(
            lb.getLeaderboard(),
            this.state.sortBy
          ),
          showInput: false,
          newRecordIndex: -1,
        });
      } else {
        this.checkNewRecord();
      }
    }
  }

  checkNewRecord() {
    const { points, clearLines, duration } = this.props;
    if (points === 0 && clearLines === 0) {
      return;
    }

    const leaderboard = lb.getLeaderboard();
    const insertIndex = lb.checkCanInsert(
      leaderboard,
      points,
      clearLines,
      duration
    );

    if (insertIndex >= 0) {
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
    const { nickname, sortBy } = this.state;

    if (!nickname.trim()) {
      return;
    }

    const newLeaderboard = lb.insertRecord(
      lb.getLeaderboard(),
      nickname,
      points,
      clearLines,
      duration
    );

    this.setState({
      leaderboard: lb.sortLeaderboard(newLeaderboard, sortBy),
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

  handleSortChange(sortBy) {
    const { leaderboard } = this.state;
    this.setState({
      sortBy,
      leaderboard: lb.sortLeaderboard(leaderboard, sortBy),
    });
  }

  handleClear() {
    this.setState({ showConfirm: true });
  }

  handleConfirmClear() {
    lb.clearLeaderboard();
    this.setState({
      leaderboard: [],
      showConfirm: false,
    });
  }

  handleCancelClear() {
    this.setState({ showConfirm: false });
  }

  render() {
    const { visible, points, clearLines, duration, isMenuMode } = this.props;
    const {
      leaderboard,
      showInput,
      nickname,
      newRecordIndex,
      sortBy,
      showConfirm,
    } = this.state;

    if (!visible) {
      return null;
    }

    return (
      <div className={style.leaderboardOverlay}>
        <div className={style.leaderboard}>
          <h2 className={style.title}>
            {lb.getI18nText('leaderboard', '本地排行榜')}
          </h2>

          {showInput && !isMenuMode && (
            <div className={style.newRecord}>
              <p className={style.newRecordTitle}>
                {lb.getI18nText('newRecord', '🎉 新纪录！')}
              </p>
              <div className={style.currentScore}>
                <span>
                  {lb.getI18nText('point', '得分')}: {points}
                </span>
                <span>
                  {lb.getI18nText('cleans', '行数')}: {clearLines}
                </span>
                <span>
                  {lb.getI18nText('duration', '时长')}:{' '}
                  {lb.formatDuration(duration)}
                </span>
              </div>
              <div className={style.nicknameInput}>
                <input
                  type="text"
                  placeholder={lb.getI18nText('enterNickname', '输入昵称')}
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
                  {lb.getI18nText('save', '保存')}
                </button>
              </div>
            </div>
          )}

          {isMenuMode && (
            <div className={style.toolbar}>
              <div className={style.sortButtons}>
                <span className={style.sortLabel}>
                  {lb.getI18nText('sortBy', '排序')}:
                </span>
                <button
                  className={cn(style.sortBtn, {
                    [style.active]: sortBy === lb.SORT_BY_POINTS,
                  })}
                  onClick={() => this.handleSortChange(lb.SORT_BY_POINTS)}
                >
                  {lb.getI18nText('sortByPoints', '得分')}
                </button>
                <button
                  className={cn(style.sortBtn, {
                    [style.active]: sortBy === lb.SORT_BY_LINES,
                  })}
                  onClick={() => this.handleSortChange(lb.SORT_BY_LINES)}
                >
                  {lb.getI18nText('sortByLines', '行数')}
                </button>
                <button
                  className={cn(style.sortBtn, {
                    [style.active]: sortBy === lb.SORT_BY_DURATION,
                  })}
                  onClick={() => this.handleSortChange(lb.SORT_BY_DURATION)}
                >
                  {lb.getI18nText('sortByDuration', '时间')}
                </button>
              </div>
              <button
                className={style.clearBtn}
                onClick={this.handleClear}
              >
                {lb.getI18nText('clear', '清空')}
              </button>
            </div>
          )}

          {showConfirm && (
            <div className={style.confirmDialog}>
              <p className={style.confirmText}>
                {lb.getI18nText(
                  'confirmClear',
                  '确定要清空排行榜吗？'
                )}
              </p>
              <div className={style.confirmButtons}>
                <button
                  className={style.confirmBtn}
                  onClick={this.handleConfirmClear}
                >
                  {lb.getI18nText('confirm', '确定')}
                </button>
                <button
                  className={style.cancelBtn}
                  onClick={this.handleCancelClear}
                >
                  {lb.getI18nText('cancel', '取消')}
                </button>
              </div>
            </div>
          )}

          <div className={style.leaderboardList}>
            {leaderboard.length === 0 ? (
              <p className={style.empty}>
                {lb.getI18nText('noRecords', '暂无记录')}
              </p>
            ) : (
              <table className={style.table}>
                <thead>
                  <tr>
                    <th className={style.rankCol}>#</th>
                    <th className={style.nameCol}>
                      {lb.getI18nText('nickname', '昵称')}
                    </th>
                    <th className={style.pointCol}>
                      {lb.getI18nText('point', '得分')}
                    </th>
                    <th className={style.lineCol}>
                      {lb.getI18nText('cleans', '行数')}
                    </th>
                    <th className={style.durationCol}>
                      {lb.getI18nText('duration', '时长')}
                    </th>
                    <th className={style.dateCol}>
                      {lb.getI18nText('date', '日期')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((record, index) => {
                    const isHighlight =
                      index === newRecordIndex &&
                      showInput === false &&
                      !isMenuMode;
                    return (
                      <tr
                        key={index}
                        className={cn({
                          [style.highlight]: isHighlight,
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
                        <td className={style.durationCol}>
                          {lb.formatDuration(record.duration)}
                        </td>
                        <td className={style.dateCol}>
                          {lb.formatDate(record.date)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <button
            className={style.closeBtn}
            onClick={this.handleClose}
          >
            {lb.getI18nText('close', '关闭')}
          </button>
        </div>
      </div>
    );
  }
}

Leaderboard.propTypes = {
  visible: propTypes.bool.isRequired,
  points: propTypes.number,
  clearLines: propTypes.number,
  duration: propTypes.number,
  isMenuMode: propTypes.bool,
  onClose: propTypes.func,
};

Leaderboard.defaultProps = {
  points: 0,
  clearLines: 0,
  duration: 0,
  isMenuMode: false,
  onClose: null,
};
