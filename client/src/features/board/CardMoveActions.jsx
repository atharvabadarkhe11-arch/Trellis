import { runAsyncAction } from "../../utils/runAsyncAction";

function CardMoveActions({
  canMoveUp,
  canMoveDown,
  canMoveLeft,
  canMoveRight,
  onMoveUp,
  onMoveDown,
  onMoveLeft,
  onMoveRight,
  isMoving
}) {
  return (
    <div className="card-move-actions">
      <button
        type="button"
        className="move-button move-button--compact"
        onClick={() => runAsyncAction(onMoveUp)}
        disabled={!canMoveUp || isMoving}
      >
        Move Up
      </button>
      <button
        type="button"
        className="move-button move-button--compact"
        onClick={() => runAsyncAction(onMoveDown)}
        disabled={!canMoveDown || isMoving}
      >
        Move Down
      </button>
      <button
        type="button"
        className="move-button move-button--compact"
        onClick={() => runAsyncAction(onMoveLeft)}
        disabled={!canMoveLeft || isMoving}
      >
        Move Left
      </button>
      <button
        type="button"
        className="move-button move-button--compact"
        onClick={() => runAsyncAction(onMoveRight)}
        disabled={!canMoveRight || isMoving}
      >
        Move Right
      </button>
    </div>
  );
}

export default CardMoveActions;
