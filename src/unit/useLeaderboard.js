import { LeaderboardKey, i18n, lan } from './const';

const MAX_RECORDS = 10;

const SORT_BY_POINTS = 'points';
const SORT_BY_LINES = 'lines';
const SORT_BY_DURATION = 'duration';

const compareRecords = (a, b, sortBy) => {
  if (sortBy === SORT_BY_LINES) {
    if (a.lines !== b.lines) {
      return b.lines - a.lines;
    }
    if (a.points !== b.points) {
      return b.points - a.points;
    }
  } else if (sortBy === SORT_BY_DURATION) {
    if (a.duration !== b.duration) {
      return a.duration - b.duration;
    }
    if (a.points !== b.points) {
      return b.points - a.points;
    }
  } else {
    if (a.points !== b.points) {
      return b.points - a.points;
    }
    if (a.lines !== b.lines) {
      return b.lines - a.lines;
    }
  }
  if (a.duration !== b.duration) {
    return a.duration - b.duration;
  }
  return b.date - a.date;
};

const sortLeaderboard = (leaderboard, sortBy) =>
  [...leaderboard].sort((a, b) => compareRecords(a, b, sortBy));

const getLeaderboard = () => {
  try {
    const data = localStorage.getItem(LeaderboardKey);
    if (!data) {
      return [];
    }
    const leaderboard = JSON.parse(data);
    return sortLeaderboard(leaderboard, SORT_BY_POINTS);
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

const clearLeaderboard = () => {
  try {
    localStorage.removeItem(LeaderboardKey);
  } catch (e) {
    // 清空失败时静默处理
  }
};

const findInsertIndex = (leaderboard, newRecord) => {
  for (let i = 0; i < leaderboard.length; i++) {
    if (compareRecords(newRecord, leaderboard[i], SORT_BY_POINTS) < 0) {
      return i;
    }
  }
  return leaderboard.length;
};

const checkCanInsert = (leaderboard, points, clearLines, duration) => {
  const newRecord = {
    points,
    lines: clearLines,
    duration,
    date: Date.now(),
  };
  const insertIndex = findInsertIndex(leaderboard, newRecord);
  return insertIndex < MAX_RECORDS ? insertIndex : -1;
};

const insertRecord = (leaderboard, nickname, points, clearLines, duration) => {
  if (!nickname.trim()) {
    return leaderboard;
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
  return newLeaderboard;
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

const getI18nText = (key, defaultText) => (
  i18n[key] ? i18n[key][lan] : defaultText
);

const useLeaderboard = () => ({
  MAX_RECORDS,
  SORT_BY_POINTS,
  SORT_BY_LINES,
  SORT_BY_DURATION,
  getLeaderboard,
  saveLeaderboard,
  clearLeaderboard,
  sortLeaderboard,
  findInsertIndex,
  checkCanInsert,
  insertRecord,
  formatDuration,
  formatDate,
  getI18nText,
});

export default useLeaderboard;
