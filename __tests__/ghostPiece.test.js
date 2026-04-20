import { List } from 'immutable';
import { want, getGhostXy, isClear } from '../src/unit';
import { blankLine, blockShape, origin } from '../src/unit/const';
import Block from '../src/unit/block';

describe('幽灵方块功能测试', () => {
  const createMatrix = (rows = 20, cols = 10) => {
    const matrix = [];
    for (let i = 0; i < rows; i++) {
      matrix.push(List(blankLine.slice()));
    }
    return List(matrix);
  };

  const createMatrixWithObstacles = (obstacles) => {
    let matrix = createMatrix();
    obstacles.forEach(([row, col]) => {
      const line = matrix.get(row).set(col, 1);
      matrix = matrix.set(row, line);
    });
    return matrix;
  };

  const createBlock = (type, xy) => {
    return new Block({ type, xy });
  };

  describe('1. want 函数 - 边界检查', () => {
    test('左边界：方块左移超出左边界应返回 false', () => {
      const matrix = createMatrix();
      const shape = List([List([1, 1, 1, 1])]);
      expect(want({ shape, xy: [0, -1] }, matrix)).toBe(false);
      expect(want({ shape, xy: [0, 0] }, matrix)).toBe(true);
    });

    test('右边界：方块右移超出右边界应返回 false', () => {
      const matrix = createMatrix();
      const shape = List([List([1, 1, 1, 1])]);
      expect(want({ shape, xy: [0, 7] }, matrix)).toBe(false);
      expect(want({ shape, xy: [0, 6] }, matrix)).toBe(true);
    });

    test('下边界：方块超出下边界应返回 false', () => {
      const matrix = createMatrix();
      const shape = List([List([1])]);
      expect(want({ shape, xy: [20, 5] }, matrix)).toBe(false);
      expect(want({ shape, xy: [19, 5] }, matrix)).toBe(true);
    });

    test('上边界：方块部分在屏幕外（负数坐标）应返回 true', () => {
      const matrix = createMatrix();
      const shape = List([List([1, 1]), List([1, 1])]);
      expect(want({ shape, xy: [-1, 4] }, matrix)).toBe(true);
    });

    test('O 型方块边界检查', () => {
      const matrix = createMatrix();
      
      const oShape = List([
        List([1, 1]),
        List([1, 1]),
      ]);
      expect(want({ shape: oShape, xy: [18, 9] }, matrix)).toBe(false);
      expect(want({ shape: oShape, xy: [18, 8] }, matrix)).toBe(true);
      expect(want({ shape: oShape, xy: [18, 0] }, matrix)).toBe(true);
      expect(want({ shape: oShape, xy: [18, -1] }, matrix)).toBe(false);
    });

    test('T 型方块边界检查', () => {
      const matrix = createMatrix();
      
      const tShape = List([
        List([0, 1, 0]),
        List([1, 1, 1]),
      ]);
      expect(want({ shape: tShape, xy: [18, 8] }, matrix)).toBe(false);
      expect(want({ shape: tShape, xy: [18, 7] }, matrix)).toBe(true);
    });
  });

  describe('2. want 函数 - 障碍物检查', () => {
    test('方块与单个障碍物碰撞应返回 false', () => {
      const matrix = createMatrixWithObstacles([[15, 5]]);
      const shape = List([List([1])]);
      expect(want({ shape, xy: [15, 5] }, matrix)).toBe(false);
      expect(want({ shape, xy: [15, 4] }, matrix)).toBe(true);
    });

    test('L 型形状与障碍物碰撞检查', () => {
      const matrix = createMatrixWithObstacles([[15, 6]]);
      const lShape = List([
        List([0, 0, 1]),
        List([1, 1, 1]),
      ]);
      expect(want({ shape: lShape, xy: [14, 4] }, matrix)).toBe(false);
      expect(want({ shape: lShape, xy: [14, 3] }, matrix)).toBe(true);
    });

    test('方块在障碍物上方应返回 true', () => {
      const matrix = createMatrixWithObstacles([[15, 5]]);
      const shape = List([List([1])]);
      expect(want({ shape, xy: [14, 5] }, matrix)).toBe(true);
    });

    test('多个障碍物碰撞检查', () => {
      const matrix = createMatrixWithObstacles([[15, 3], [15, 5], [16, 4]]);
      const tShape = List([
        List([0, 1, 0]),
        List([1, 1, 1]),
      ]);
      expect(want({ shape: tShape, xy: [15, 3] }, matrix)).toBe(false);
    });
  });

  describe('3. getGhostXy - 幽灵方块位置计算', () => {
    test('空方块应返回 null', () => {
      const matrix = createMatrix();
      expect(getGhostXy(null, matrix)).toBe(null);
    });

    test('空矩阵下方块应落到最底部', () => {
      const matrix = createMatrix();
      const block = createBlock('O', [0, 4]);
      const ghostXy = getGhostXy(block, matrix);
      expect(ghostXy[0]).toBe(18);
      expect(ghostXy[1]).toBe(4);
    });

    test('I 型方块落到最底部', () => {
      const matrix = createMatrix();
      const block = createBlock('I', [0, 3]);
      const ghostXy = getGhostXy(block, matrix);
      expect(ghostXy[0]).toBe(19);
      expect(ghostXy[1]).toBe(3);
    });

    test('方块应落到障碍物上方', () => {
      const matrix = createMatrixWithObstacles([[15, 4], [15, 5]]);
      const block = createBlock('O', [0, 4]);
      const ghostXy = getGhostXy(block, matrix);
      expect(ghostXy[0]).toBe(13);
      expect(ghostXy[1]).toBe(4);
    });

    test('方块应落到多层障碍物上方', () => {
      const matrix = createMatrixWithObstacles([
        [18, 4], [18, 5],
        [19, 3], [19, 4], [19, 5], [19, 6],
      ]);
      const block = createBlock('O', [0, 4]);
      const ghostXy = getGhostXy(block, matrix);
      expect(ghostXy[0]).toBe(16);
    });

    test('I 型方块落到障碍物上方', () => {
      const matrix = createMatrixWithObstacles([
        [18, 3], [18, 4], [18, 5], [18, 6],
        [19, 3], [19, 4], [19, 5], [19, 6],
      ]);
      
      const iBlock = createBlock('I', [0, 3]);
      expect(getGhostXy(iBlock, matrix)[0]).toBe(17);
    });
  });

  describe('4. 旋转踢墙测试', () => {
    test('I 型方块旋转后的踢墙偏移', () => {
      const block1 = new Block({ type: 'I', xy: [5, 3], rotateIndex: 0 });
      const rotated1 = block1.rotate();
      expect(rotated1.xy[0]).toBe(5 + origin.I[0][0]);
      expect(rotated1.xy[1]).toBe(3 + origin.I[0][1]);

      const block2 = new Block({ type: 'I', xy: rotated1.xy, rotateIndex: 1 });
      const rotated2 = block2.rotate();
      expect(rotated2.xy[0]).toBe(rotated1.xy[0] + origin.I[1][0]);
      expect(rotated2.xy[1]).toBe(rotated1.xy[1] + origin.I[1][1]);
    });

    test('T 型方块旋转后的踢墙偏移', () => {
      const block1 = new Block({ type: 'T', xy: [5, 4], rotateIndex: 0 });
      const rotated1 = block1.rotate();
      expect(rotated1.xy[0]).toBe(5 + origin.T[0][0]);
      expect(rotated1.xy[1]).toBe(4 + origin.T[0][1]);
    });

    test('旋转后幽灵位置应重新计算', () => {
      const matrix = createMatrix();
      const block = new Block({ type: 'I', xy: [0, 3], rotateIndex: 0 });
      
      const ghost1 = getGhostXy(block, matrix);
      const rotated = block.rotate();
      const rotatedBlock = new Block({ 
        type: rotated.type, 
        shape: rotated.shape, 
        xy: rotated.xy,
        rotateIndex: rotated.rotateIndex 
      });
      const ghost2 = getGhostXy(rotatedBlock, matrix);
      
      expect(ghost1).not.toEqual(ghost2);
    });

    test('O 型方块旋转不改变形状和位置', () => {
      const block = new Block({ type: 'O', xy: [5, 4], rotateIndex: 0 });
      const rotated = block.rotate();
      expect(rotated.xy).toEqual(block.xy.toArray());
    });
  });

  describe('5. 满格消除后的位置测试', () => {
    test('isClear 应识别满格行', () => {
      let matrix = createMatrix();
      expect(isClear(matrix)).toBe(false);

      const fullLine = List([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      matrix = matrix.set(19, fullLine);
      const result = isClear(matrix);
      expect(result).toEqual([19]);
    });

    test('isClear 应识别多个满格行', () => {
      const fullLine = List([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      let matrix = createMatrix();
      matrix = matrix.set(18, fullLine);
      matrix = matrix.set(19, fullLine);
      
      const result = isClear(matrix);
      expect(result).toEqual([18, 19]);
    });

    test('消除行后幽灵位置应下降', () => {
      const fullLine = List([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      let matrix = createMatrix();
      
      for (let i = 15; i < 20; i++) {
        matrix = matrix.set(i, fullLine);
      }

      const block = createBlock('O', [0, 4]);
      const ghostBefore = getGhostXy(block, matrix);
      expect(ghostBefore[0]).toBe(13);

      const newMatrix = createMatrix();
      const ghostAfter = getGhostXy(block, newMatrix);
      expect(ghostAfter[0]).toBe(18);
      expect(ghostAfter[0]).toBeGreaterThan(ghostBefore[0]);
    });

    test('部分消除后幽灵位置变化', () => {
      const fullLine = List([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      let matrix = createMatrix();
      
      matrix = matrix.set(18, fullLine);
      matrix = matrix.set(19, fullLine);
      
      const block = createBlock('O', [0, 4]);
      const ghostBefore = getGhostXy(block, matrix);
      expect(ghostBefore[0]).toBe(16);

      let matrix2 = createMatrix();
      matrix2 = matrix2.set(19, fullLine);
      const ghostAfter = getGhostXy(block, matrix2);
      expect(ghostAfter[0]).toBe(17);
    });
  });

  describe('6. 综合场景测试', () => {
    test('复杂障碍物布局的落点计算', () => {
      let matrix = createMatrix();
      matrix = matrix.set(19, List([1, 1, 1, 0, 0, 0, 0, 1, 1, 1]));
      matrix = matrix.set(18, List([1, 1, 1, 0, 0, 0, 0, 1, 1, 1]));
      matrix = matrix.set(17, List([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
      matrix = matrix.set(16, List([0, 0, 0, 1, 1, 1, 1, 0, 0, 0]));

      const block = createBlock('O', [0, 3]);
      const ghostXy = getGhostXy(block, matrix);
      expect(ghostXy[0]).toBe(14);
    });

    test('从顶部下落到底部障碍物的完整路径', () => {
      let matrix = createMatrix();
      matrix = matrix.set(19, List([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]));
      
      const block = createBlock('T', [0, 4]);
      const ghostXy = getGhostXy(block, matrix);
      
      let currentXy = block.xy;
      let steps = 0;
      while (true) {
        const nextXy = [currentXy.get(0) + 1, currentXy.get(1)];
        if (!want({ shape: block.shape, xy: nextXy }, matrix)) {
          break;
        }
        currentXy = List(nextXy);
        steps++;
      }
      
      expect(currentXy.toArray()).toEqual(ghostXy);
    });
  });
});
