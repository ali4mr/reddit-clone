import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api } from '../api';
import PostList from '../components/PostList';
import CommunityIcon from '../components/CommunityIcon';

export default function Home({ user }) {
  const [params] = useSearchParams();
  const [topCommunities, setTopCommunities] = useState([]);
  const showAll = params.get('all') === 'true';

  useEffect(() => {
    api('/communities').then(setTopCommunities);
  }, []);

  return (
    <div className="page">
      <div className="content">
        <PostList key={user?.username} url={showAll ? '/feed?all=true' : '/feed'} />
      </div>

      <aside className="right">
        <div className="box">
          <h4>POPULAR COMMUNITIES</h4>
          {topCommunities.map((c) => (
            <Link key={c.name} to={`/r/${c.name}`} className="box-row">
              <CommunityIcon name={c.name} icon={c.icon} size={32} />
              <div>
                <b>r/{c.name}</b>
                <small>{c.memberCount} members</small>
              </div>
            </Link>
          ))}
          {topCommunities.length === 0 && <p className="muted">No communities yet</p>}
        </div>
      </aside>
    </div>
  );
}
