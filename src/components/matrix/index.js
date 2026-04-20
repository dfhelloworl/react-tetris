import React from 'react';
import immutable, { List } from 'immutable';
import classnames from 'classnames';
import propTypes from 'prop-types';

import style from './index.less';
import { isClear, want } from '../../unit/';
import { fillLine, blankLine } from '../../unit/const';
import states from '../../control/states';

const t = setTimeout;

export default class Matrix extends React.Component {
  constructor() {
    super();
    this.state = {
      clearLines: false,
      animateColor: 2,
      isOver: false,
      overState: null,
    };
  }
  componentWillReceiveProps(nextProps = {}) {
    const clears = isClear(nextProps.matrix);
    const overs = nextProps.reset;
    this.setState({
      clearLines: clears,
      isOver: overs,
    });
    if (clears && !this.state.clearLines) {
      this.clearAnimate(clears);
    }
    if (!clears && overs && !this.state.isOver) {
      this.over(nextProps);
    }
  }
  shouldComponentUpdate(nextProps = {}) { // 使用Immutable 比较两个List 是否相等
    const props = this.props;
    return !(
      immutable.is(nextProps.matrix, props.matrix) &&
      immutable.is(
        (nextProps.cur && nextProps.cur.shape),
        (props.cur && props.cur.shape)
      ) &&
      immutable.is(
        (nextProps.cur && nextProps.cur.xy),
        (props.cur && props.cur.xy)
      ) &&
      nextProps.ghostPiece === props.ghostPiece
    ) || this.state.clearLines
    || this.state.isOver;
  }
  getGhostXy(cur, matrix) {
    if (!cur) {
      return null;
    }
    const shape = cur.shape;
    let xy = cur.xy;
    let nextXy = [xy.get(0) + 1, xy.get(1)];
    while (want({ shape, xy: nextXy }, matrix)) {
      xy = List(nextXy);
      nextXy = [xy.get(0) + 1, xy.get(1)];
    }
    return xy;
  }
  getResult(props = this.props) {
    const cur = props.cur;
    const shape = cur && cur.shape;
    const xy = cur && cur.xy;
    const ghostPiece = props.ghostPiece;

    let matrix = props.matrix;
    const clearLines = this.state.clearLines;
    if (clearLines) {
      const animateColor = this.state.animateColor;
      clearLines.forEach((index) => {
        matrix = matrix.set(index, List([
          animateColor,
          animateColor,
          animateColor,
          animateColor,
          animateColor,
          animateColor,
          animateColor,
          animateColor,
          animateColor,
          animateColor,
        ]));
      });
    } else if (shape) {
      // 先渲染幽灵方块
      if (ghostPiece) {
        const ghostXy = this.getGhostXy(cur, matrix);
        if (ghostXy && !immutable.is(ghostXy, xy)) {
          const rowDiff = ghostXy.get(0) - xy.get(0);
          // 如果只差 1 格，只显示底边（最底行）
          if (rowDiff === 1) {
            const lastRowIndex = shape.size - 1;
            const lastRow = shape.get(lastRowIndex);
            lastRow.forEach((n, k2) => {
              if (n && ghostXy.get(0) + lastRowIndex >= 0) {
                let line = matrix.get(ghostXy.get(0) + lastRowIndex);
                const pos = ghostXy.get(1) + k2;
                if (line.get(pos) === 0) {
                  line = line.set(pos, 3);
                  matrix = matrix.set(ghostXy.get(0) + lastRowIndex, line);
                }
              }
            });
          } else {
            // 正常显示整个幽灵方块
            shape.forEach((m, k1) => (
              m.forEach((n, k2) => {
                if (n && ghostXy.get(0) + k1 >= 0) {
                  let line = matrix.get(ghostXy.get(0) + k1);
                  const pos = ghostXy.get(1) + k2;
                  if (line.get(pos) === 0) {
                    line = line.set(pos, 3);
                    matrix = matrix.set(ghostXy.get(0) + k1, line);
                  }
                }
              })
            ));
          }
        }
      }
      // 再渲染当前方块
      shape.forEach((m, k1) => (
        m.forEach((n, k2) => {
          if (n && xy.get(0) + k1 >= 0) { // 竖坐标可以为负
            let line = matrix.get(xy.get(0) + k1);
            let color;
            if (line.get(xy.get(1) + k2) === 1 && !clearLines) { // 矩阵与方块重合
              color = 2;
            } else {
              color = 1;
            }
            line = line.set(xy.get(1) + k2, color);
            matrix = matrix.set(xy.get(0) + k1, line);
          }
        })
      ));
    }
    return matrix;
  }
  clearAnimate() {
    const anima = (callback) => {
      t(() => {
        this.setState({
          animateColor: 0,
        });
        t(() => {
          this.setState({
            animateColor: 2,
          });
          if (typeof callback === 'function') {
            callback();
          }
        }, 100);
      }, 100);
    };
    anima(() => {
      anima(() => {
        anima(() => {
          t(() => {
            states.clearLines(this.props.matrix, this.state.clearLines);
          }, 100);
        });
      });
    });
  }
  over(nextProps) {
    let overState = this.getResult(nextProps);
    this.setState({
      overState,
    });

    const exLine = (index) => {
      if (index <= 19) {
        overState = overState.set(19 - index, List(fillLine));
      } else if (index >= 20 && index <= 39) {
        overState = overState.set(index - 20, List(blankLine));
      } else {
        states.overEnd();
        return;
      }
      this.setState({
        overState,
      });
    };

    for (let i = 0; i <= 40; i++) {
      t(exLine.bind(null, i), 40 * (i + 1));
    }
  }
  render() {
    let matrix;
    if (this.state.isOver) {
      matrix = this.state.overState;
    } else {
      matrix = this.getResult();
    }
    return (
      <div className={style.matrix}>{
          matrix.map((p, k1) => (<p key={k1}>
            {
              p.map((e, k2) => <b
                className={classnames({
                  c: e === 1,
                  d: e === 2,
                  g: e === 3,
                })}
                key={k2}
              />)
            }
          </p>))
      }
      </div>
    );
  }
}

Matrix.propTypes = {
  matrix: propTypes.object.isRequired,
  cur: propTypes.object,
  reset: propTypes.bool.isRequired,
  ghostPiece: propTypes.bool.isRequired,
};
