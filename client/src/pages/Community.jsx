import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../api';
import PostList from '../components/PostList';
import CommunityIcon from '../components/CommunityIcon';
import ImageUpload from '../components/ImageUpload';
import RulesBox from '../components/RulesBox';
import { showToast } from '../components/Toast';
import { GlobeIcon, EyeIcon, PlusIcon, CakeIcon } from '../components/Icons';

export default function Community({ user }) {
  const { name } = useParams();
  const [community, setCommunity] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setCommunity(null);
    setError('');
    api(`/communities/${name}`).then(setCommunity).catch((err) => setError(err.message));
  }, [name, user]);

  async function toggleJoin() {
    if (!user) return navigate('/login');
    try {
      const action = community.isMember ? 'leave' : 'join';
      const data = await api(`/communities/${name}/${action}`, 'POST');
      setCommunity({ ...community, ...data });
    } catch (err) {
      showToast(err.message);
    }
  }

  async function updateCommunity(changes) {
    const updated = await api(`/communities/${name}`, 'PUT', changes);
    setCommunity(updated);
  }

  if (error) return <p className="empty">{error}</p>;
  if (!community) return <p className="empty">Loading...</p>;

  const isModerator = user && user.username === community.creator;
  const restricted = community.type === 'restricted';
  const canPost = community.isMember && (!restricted || isModerator);
  const icon = <CommunityIcon name={community.name} icon={community.icon} size={88} />;

  return (
    <div className="community-page">
      <div className="banner"></div>
      <div className="community-header">
        <div className="big-icon">
          {isModerator ? (
            <ImageUpload label="Change community icon" onUpload={(img) => updateCommunity({ icon: img })}>{icon}</ImageUpload>
          ) : icon}
        </div>
        <h1>r/{community.name}</h1>
        <div className="community-buttons">
          {canPost && (
            <Link to={`/submit?community=${community.name}`} className="btn btn-outline"><PlusIcon /> Create Post</Link>
          )}
          {isModerator ? (
            <span className="btn btn-outline mod-badge">Moderator</span>
          ) : (
            <button className={community.isMember ? 'btn btn-outline' : 'btn btn-blue'} onClick={toggleJoin}>
              {community.isMember ? 'Joined' : 'Join'}
            </button>
          )}
        </div>
      </div>

      <div className="page">
        <div className="content">
          <PostList url={`/communities/${community.name}/posts`} />
        </div>
        <aside className="right">
          <div className="box">
            <h3 className="box-heading">{community.name}</h3>
            <p>{community.description || 'No description'}</p>
            <p className="info-row"><CakeIcon /> Created {new Date(community.createdAt).toLocaleDateString()}</p>
            <p className="info-row">
              {restricted ? <EyeIcon /> : <GlobeIcon />} {restricted ? 'Restricted' : 'Public'}
            </p>
            {community.topics && community.topics.length > 0 && (
              <div className="topics">
                {community.topics.map((t) => <span key={t} className="topic small">{t}</span>)}
              </div>
            )}
            <div className="stats">
              <div>
                <b>{community.memberCount}</b>
                <small>{community.memberCount === 1 ? 'Member' : 'Members'}</small>
              </div>
            </div>
            <hr />
            <RulesBox
              name={community.name}
              rules={community.rules}
              isModerator={isModerator}
              onSave={(rules) => updateCommunity({ rules })}
              flat
            />
            <h4>MODERATORS</h4>
            <Link to={`/u/${community.creator}`} className="box-row">
              <span className="link">u/{community.creator}</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
