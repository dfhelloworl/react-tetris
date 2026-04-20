import * as reducerType from '../../unit/reducerType';
import { lastRecord } from '../../unit/const';

const initState = lastRecord && lastRecord.ghostPiece !== undefined
  ? !!lastRecord.ghostPiece
  : true;

const ghostPiece = (state = initState, action) => {
  switch (action.type) {
    case reducerType.GHOST_PIECE:
      return action.data;
    default:
      return state;
  }
};

export default ghostPiece;
