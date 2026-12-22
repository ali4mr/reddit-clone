import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api, timeAgo } from '../api';
import Votes from '../components/Votes';
import Comment from '../components/Comment';
import CommunityIcon from '../components/CommunityIcon';
import RulesBox from '../components/RulesBox';
import ConfirmDialog from '../components/ConfirmDialog';
import { showToast } from '../components/Toast';
import { sharePost } from '../components/PostCard';
import { CommentIcon, SparkIcon, PencilIcon, TrashIcon, BackIcon, ShareIcon } from '../components/Icons';

export default function PostPage({ user }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [community, setCommunity] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [commentOpen, setCommentOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [confirmBox, setConfirmBox] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        const data = await api(`/posts/${id}`);
        setPost(data);
        setComments(await api(`/posts/${id}/comments`));
        setCommunity(await api(`/communities/${data.community}`));
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id, user]);

  if (error) return <p className="empty">{error}</p>;
  if (!post) return <p className="empty">Loading...</p>;

  const isAuthor = user && user.username === post.author;
  const isModerator = user && user.username === post.moderator;

  async function savePost() {
    try {
      const updated = await api(`/posts/${id}`, 'PUT', { body: editText });
      setPost({ ...post, ...updated });
      setSummary(null);
      setEditing(false);
    } catch (err) {
      showToast(err.message);
    }
  }

  function askDeletePost() {
    setConfirmBox({
      title: isAuthor ? 'Delete post?' : 'Remove post?',
      message: 'Once you delete this post, it can’t be restored.',
      action: async () => {
        await api(`/posts/${id}`, 'DELETE');
        showToast('Post deleted');
        navigate(`/r/${post.community}`);
      },
    });
  }

  function askDeleteComment(commentId) {
    setConfirmBox({
      title: 'Delete comment?',
      message: 'Are you sure you want to delete your comment?',
      action: async () => {
        const updated = await api(`/comments/${commentId}`, 'DELETE');
        setComments(comments.map((c) => (c.id === commentId ? updated : c)));
      },
    });
  }

  async function runConfirm() {
    try {
      await confirmBox.action();
    } catch (err) {
      showToast(err.message);
    }
    setConfirmBox(null);
  }

  async function summarize() {
    setLoadingSummary(true);
    try {
      const data = await api(`/posts/${id}/summary`, 'POST');
      if (!data.translations) throw new Error('Bilingual summary unavailable');
      setSummary({ id, ...data.translations });
    } catch (err) {
      showToast(err.message);
    }
    setLoadingSummary(false);
  }

  async function addComment(body, parentId = null) {
    try {
      const comment = await api(`/posts/${id}/comments`, 'POST', { body, parentId });
      setComments([...comments, comment]);
    } catch (err) {
      showToast(err.message);
    }
  }

  async function editComment(commentId, body) {
    try {
      const updated = await api(`/comments/${commentId}`, 'PUT', { body });
      setComments(comments.map((c) => (c.id === commentId ? updated : c)));
    } catch (err) {
      showToast(err.message);
    }
  }

  async function submitComment() {
    await addComment(newComment);
    setNewComment('');
    setCommentOpen(false);
  }

  function cancelComment() {
    setNewComment('');
    setCommentOpen(false);
  }

  async function saveRules(rules) {
    const updated = await api(`/communities/${post.community}`, 'PUT', { rules });
    setCommunity(updated);
  }

  return (
    <div className="page">
      <div className="content">
        <div className="post-header">
          <button className="icon-button back-button" onClick={() => navigate(-1)} aria-label="Go back"><BackIcon /></button>
          <CommunityIcon name={post.community} icon={post.communityIcon} size={32} />
          <div className="post-header-text">
            <div>
              <Link to={`/r/${post.community}`} className="bold">r/{post.community}</Link>
              <span className="muted"> • {timeAgo(post.createdAt)}</span>
              {post.edited && <span className="muted"> • edited</span>}
            </div>
            <Link to={`/u/${post.author}`} className="post-author">{post.author}</Link>
          </div>
        </div>

        <h1 className="post-title-big">{post.title}</h1>

        {editing ? (
          <div className="comment-box open">
            <textarea rows="6" value={editText} onChange={(e) => setEditText(e.target.value)} autoFocus />
            <div className="comment-box-buttons">
              <button className="btn btn-gray btn-sm" onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn btn-blue btn-sm" onClick={savePost}>Save</button>
            </div>
          </div>
        ) : (
          <p className="post-body">{post.body}</p>
        )}

        {post.image && <img className="post-image" src={post.image} alt={post.title} />}

        {summary?.id === id && (
          <div className="summary" role="status">
            <SparkIcon />
            <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
              <div lang="en" dir="ltr">
                <strong>English</strong>
                <div>{summary.en}</div>
              </div>
              <div lang="ar" dir="rtl" style={{ marginTop: 12, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <strong>العربية</strong>
                <div>{summary.ar}</div>
              </div>
            </div>
          </div>
        )}

        <div className="post-actions">
          <Votes url={`/posts/${post.id}/vote`} score={post.score} myVote={post.myVote} />
          <span className="pill"><CommentIcon /> {comments.length}</span>
          <button className="pill" onClick={() => sharePost(post.id)}><ShareIcon /> Share</button>
          <button className="pill" onClick={summarize} disabled={loadingSummary}>
            <SparkIcon /> {loadingSummary ? 'Summarizing...' : 'Summarize'}
          </button>
          {isAuthor && (
            <button className="pill" onClick={() => { setEditText(post.body); setEditing(true); }}><PencilIcon /> Edit</button>
          )}
          {(isAuthor || isModerator) && (
            <button className="pill" onClick={askDeletePost}><TrashIcon /> {isAuthor ? 'Delete' : 'Remove'}</button>
          )}
        </div>

        {user ? (
          <div className={commentOpen ? 'comment-box open' : 'comment-box'}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onFocus={() => setCommentOpen(true)}
              placeholder="Join the conversation"
              aria-label="Add a comment"
            />
            {commentOpen && (
              <div className="comment-box-buttons">
                <button className="btn btn-gray btn-sm" onClick={cancelComment}>Cancel</button>
                <button className="btn btn-blue btn-sm" onClick={submitComment} disabled={!newComment.trim()}>Comment</button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="comment-box login-prompt">Log in to join the conversation</Link>
        )}

        {comments.length === 0 && (
          <div className="empty small-empty">
            <h3>Be the first to comment</h3>
            <p>Nobody's responded to this post yet. Add your thoughts and get the conversation going.</p>
          </div>
        )}

        {comments
          .filter((c) => c.parentId === null)
          .map((c) => (
            <Comment
              key={c.id}
              comment={c}
              comments={comments}
              user={user}
              isModerator={isModerator}
              postAuthor={post.author}
              onReply={addComment}
              onEdit={editComment}
              onDelete={askDeleteComment}
            />
          ))}
      </div>

      <aside className="right">
        {community && (
          <>
            <div className="box">
              <div className="about-title">
                <CommunityIcon name={community.name} icon={community.icon} size={40} />
                <b>r/{community.name}</b>
              </div>
              <p>{community.description || 'No description'}</p>
              <p><b>{community.memberCount}</b> <span className="muted">members</span></p>
              <Link to={`/r/${community.name}`} className="btn btn-blue wide">View Community</Link>
            </div>
            <RulesBox name={community.name} rules={community.rules} isModerator={isModerator} onSave={saveRules} />
          </>
        )}
      </aside>

      {confirmBox && (
        <ConfirmDialog
          title={confirmBox.title}
          message={confirmBox.message}
          onConfirm={runConfirm}
          onCancel={() => setConfirmBox(null)}
        />
      )}
    </div>
  );
}
