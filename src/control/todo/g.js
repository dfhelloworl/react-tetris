import event from '../../unit/event';
import actions from '../../actions';

const down = (store) => {
  store.dispatch(actions.keyboard.ghostPiece(true));
  if (store.getState().get('lock')) {
    return;
  }
  event.down({
    key: 'g',
    once: true,
    callback: () => {
      if (store.getState().get('lock')) {
        return;
      }
      store.dispatch(actions.ghostPiece(!store.getState().get('ghostPiece')));
    },
  });
};

const up = (store) => {
  store.dispatch(actions.keyboard.ghostPiece(false));
  event.up({
    key: 'g',
  });
};


export default {
  down,
  up,
};
