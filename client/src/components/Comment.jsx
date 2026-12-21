import { useState } from 'react';
import { Link } from 'react-router';
import { timeAgo } from '../api';
import Avatar from './Avatar';
import Votes from './Votes';
import { CommentIcon, PencilIcon, TrashIcon, PlusCircleIcon, MinusCircleIcon } from './Icons';

export default function Comment({ comment, comments, user, isModerator, postAuthor, onReply, onEdit, onDelete }) {
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const replies = comments.filter((c) => c.parentId === comment.id);
  const isAuthor = user && user.username === comment.author;

  async function sendReply() {
    await onReply(text, comment.id);
    setText('');
    setReplying(false);
  }

  async function saveEdit() {
    await onEdit(comment.id, text);
    setEditing(false);
  }

  function startEdit() {
    setText(comment.body);
    setEditing(true);
  }

  return (
    <div className={collapsed ? 'comment collapsed' : 'comment'}>
      <div className="comment-avatar">
        {collapsed ? (
          <button className="icon-button expand-button" onClick={() => setCollapsed(false)} aria-label="Expand comment">
            <PlusCircleIcon />
          </button>
        ) : comment.deleted ? (
          <span className="avatar deleted-avatar"></span>
        ) : (
          <Avatar name={comment.author} src={comment.authorAvatar} size={32} />
        )}
      </div>

      <div className="comment-head">
        {comment.deleted ? (
          <span className="muted">[deleted]</span>
        ) : (
          <Link to={`/u/${comment.author}`} className="bold">{comment.author}</Link>
        )}
        {!comment.deleted && comment.author === postAuthor && <span className="op-badge">OP</span>}
        <span className="dot-sep">•</span>
        <span>{timeAgo(comment.createdAt)}</span>
        {comment.edited && <span>• edited</span>}
        {collapsed && replies.length > 0 && <span>• {replies.length} {replies.length === 1 ? 'reply' : 'replies'}</span>}
      </div>

      {!collapsed && (
        <>
          <button className="thread-line" onClick={() => setCollapsed(true)} aria-label="Collapse thread"></button>

          <div className="comment-content">
            {editing ? (
              <div className="comment-box open">
                <textarea value={text} onChange={(e) => setText(e.target.value)} autoFocus />
                <div className="comment-box-buttons">
                  <button className="btn btn-gray btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                  <button className="btn btn-blue btn-sm" onClick={saveEdit} disabled={!text.trim()}>Save</button>
                </div>
              </div>
            ) : (
              <p className={comment.deleted ? 'comment-body muted' : 'comment-body'}>{comment.body}</p>
            )}

            {!editing && (
              <div className="comment-actions">
                {replies.length > 0 && (
                  <button className="icon-button collapse-button" onClick={() => setCollapsed(true)} aria-label="Collapse thread">
                    <MinusCircleIcon />
                  </button>
                )}
                {!comment.deleted && (
                  <>
                    <Votes url={`/comments/${comment.id}/vote`} score={comment.score} myVote={comment.myVote} flat />
                    {user && <button onClick={() => setReplying(!replying)}><CommentIcon /> Reply</button>}
                    {isAuthor && <button onClick={startEdit}><PencilIcon /> Edit</button>}
                    {(isAuthor || isModerator) && (
                      <button onClick={() => onDelete(comment.id)}><TrashIcon /> {isAuthor ? 'Delete' : 'Remove'}</button>
                    )}
                  </>
                )}
              </div>
            )}

            {replying && (
              <div className="comment-box open">
                <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={`Reply to ${comment.author}`} autoFocus />
                <div className="comment-box-buttons">
                  <button className="btn btn-gray btn-sm" onClick={() => setReplying(false)}>Cancel</button>
                  <button className="btn btn-blue btn-sm" onClick={sendReply} disabled={!text.trim()}>Reply</button>
                </div>
              </div>
            )}

            {replies.map((reply) => (
              <Comment
                key={reply.id}
                comment={reply}
                comments={comments}
                user={user}
                isModerator={isModerator}
                postAuthor={postAuthor}
                onReply={onReply}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
