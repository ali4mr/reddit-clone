import { Link } from 'react-router';
import { timeAgo } from '../api';
import Votes from './Votes';
import CommunityIcon from './CommunityIcon';
import { showToast } from './Toast';
import { CommentIcon, ShareIcon } from './Icons';

export function sharePost(id) {
  navigator.clipboard
    .writeText(`${window.location.origin}/post/${id}`)
    .then(() => showToast('Link copied to clipboard'))
    .catch(() => showToast('Could not copy link'));
}

export default function PostCard({ post }) {
  return (
    <article className="post-card">
      <div className="post-meta">
        <Link to={`/r/${post.community}`} className="meta-community">
          <CommunityIcon name={post.community} icon={post.communityIcon} size={24} />
          <span className="bold">r/{post.community}</span>
        </Link>
        <span className="dot-sep">•</span>
        <span>{timeAgo(post.createdAt)}</span>
      </div>

      <Link to={`/post/${post.id}`} className="post-link">
        <h3 className="post-title">{post.title}</h3>
        {post.body && <p className="post-preview">{post.body}</p>}
        {post.image && <img className="post-image" src={post.image} alt={post.title} />}
      </Link>

      <div className="post-actions">
        <Votes url={`/posts/${post.id}/vote`} score={post.score} myVote={post.myVote} />
        <Link to={`/post/${post.id}`} className="pill" aria-label={`${post.commentCount} comments`}>
          <CommentIcon /> {post.commentCount}
        </Link>
        <button className="pill" onClick={() => sharePost(post.id)}><ShareIcon /> Share</button>
      </div>
    </article>
  );
}
