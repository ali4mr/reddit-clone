import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { api } from '../api';
import PostList from '../components/PostList';
import Avatar from '../components/Avatar';
import ImageUpload from '../components/ImageUpload';
import { showToast } from '../components/Toast';
import { CameraIcon, TrashIcon, PencilIcon } from '../components/Icons';

export default function Profile({ user, onUserUpdate }) {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setEditing(false);
    setProfile(null);
    setError('');
    api(`/users/${username}`).then(setProfile).catch((err) => setError(err.message));
  }, [username]);

  if (error) return <p className="empty">{error}</p>;
  if (!profile) return <p className="empty">Loading...</p>;

  const isMe = user && user.username === profile.username;

  function startEdit() {
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setEditing(true);
  }

  async function saveProfile(e) {
    e.preventDefault();
    try {
      const updated = await api('/users/me', 'PUT', { displayName, bio });
      setProfile({ ...profile, ...updated });
      onUserUpdate(updated);
      setEditing(false);
    } catch (err) {
      showToast(err.message);
    }
  }

  async function changeAvatar(avatar) {
    try {
      const updated = await api('/users/me', 'PUT', { avatar });
      setProfile({ ...profile, ...updated });
      onUserUpdate(updated);
      showToast(avatar ? 'Avatar updated' : 'Avatar removed');
    } catch (err) {
      showToast(err.message);
    }
  }

  const avatarSrc = isMe ? user.avatar : profile.avatar;
  const avatar = <Avatar name={profile.username} src={avatarSrc} size={80} />;
  const name = profile.displayName || profile.username;

  return (
    <div className="page">
      <div className="content">
        <div className="profile-header">
          <div className="big-icon">
            {isMe ? <ImageUpload label="Change avatar" onUpload={changeAvatar}>{avatar}</ImageUpload> : avatar}
          </div>
          <div>
            <h1>{name}</h1>
            <p className="muted">u/{profile.username}</p>
          </div>
        </div>

        {editing && (
          <form className="box edit-profile" onSubmit={saveProfile}>
            <h3 className="box-heading">Edit profile</h3>
            <label className="float-field">
              <input placeholder=" " maxLength={30} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              <span>Display name</span>
            </label>
            <label className="float-field">
              <textarea placeholder=" " maxLength={200} value={bio} onChange={(e) => setBio(e.target.value)} />
              <span>About</span>
            </label>
            <div className="form-buttons">
              <button type="button" className="btn btn-gray" onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn btn-blue">Save</button>
            </div>
          </form>
        )}

        <div className="tabs">
          <span className="tab active">Posts</span>
        </div>

        <PostList url={`/users/${profile.username}/posts`} />
      </div>

      <aside className="right">
        <div className="box profile-card">
          <div className="profile-banner"></div>
          <div className="profile-card-body">
            <h3 className="box-heading">{name}</h3>
            {profile.bio && <p className="bio">{profile.bio}</p>}

            {isMe && !editing && (
              <div className="profile-buttons">
                <button className="btn btn-gray btn-sm" onClick={startEdit}><PencilIcon /> Edit profile</button>
                <ImageUpload label="Change avatar" className="btn btn-gray btn-sm" badge={false} onUpload={changeAvatar}>
                  <CameraIcon /> Change avatar
                </ImageUpload>
                {avatarSrc && (
                  <button className="btn btn-gray btn-sm" onClick={() => changeAvatar('')}><TrashIcon /> Remove avatar</button>
                )}
              </div>
            )}

            <div className="stats">
              <div>
                <b>{profile.karma}</b>
                <small>Karma</small>
              </div>
              <div>
                <b>{profile.postCount}</b>
                <small>Posts</small>
              </div>
              <div>
                <b>{new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</b>
                <small>Cake day</small>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
