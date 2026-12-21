import { useEffect, useState } from 'react';
import { api } from '../api';
import PostCard from './PostCard';

export default function PostList({ url }) {
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  async function loadPage(pageNumber) {
    const join = url.includes('?') ? '&' : '?';
    const data = await api(`${url}${join}sort=${sort}&page=${pageNumber}`);
    setPosts(pageNumber === 1 ? data.posts : [...posts, ...data.posts]);
    setPage(pageNumber);
    setHasMore(data.hasMore);
  }

  useEffect(() => {
    loadPage(1);
  }, [url, sort]);

  return (
    <div>
      <div className="sort-bar">
        <button className={sort === 'new' ? 'active' : ''} onClick={() => setSort('new')}>New</button>
        <button className={sort === 'top' ? 'active' : ''} onClick={() => setSort('top')}>Top</button>
      </div>

      {posts.map((post) => (
        <PostCard key={post.id + sort} post={post} />
      ))}

      {posts.length === 0 && <p className="empty">No posts yet</p>}

      {hasMore && (
        <button className="btn btn-gray load-more" onClick={() => loadPage(page + 1)}>
          Load more
        </button>
      )}
    </div>
  );
}
