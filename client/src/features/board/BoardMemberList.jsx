import { runAsyncAction } from "../../utils/runAsyncAction";

function BoardMemberList({ members, onRemoveMember, removingMemberId }) {
  return (
    <div className="board-member-list">
      {members.map((member) => (
        <div key={member.id} className="board-member-chip">
          <span>{member.name}</span>
          <button
            type="button"
            className="board-member-chip__remove"
            onClick={() => runAsyncAction(() => onRemoveMember(member))}
            disabled={removingMemberId === member.id}
            aria-label={`Remove ${member.name}`}
          >
            {removingMemberId === member.id ? "Removing..." : "Remove"}
          </button>
        </div>
      ))}
    </div>
  );
}

export default BoardMemberList;
