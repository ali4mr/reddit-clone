import { useState } from 'react';
import { Routes, Route } from 'react-router';
import { api } from './api';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import CreateCommunityModal from './components/CreateCommunityModal';
import Toast from './components/Toast';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Community from './pages/Community';
import CreatePost from './pages/CreatePost';
import PostPage from './pages/PostPage';
import Profile from './pages/Profile';
import Search from './pages/Search';

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [creatingCommunity, setCreatingCommunity] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function login(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }

  function updateUser(data) {
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
  }

  function logout() {
    api('/logout', 'POST').catch(() => {});
    localStorage.clear();
    setUser(null);
  }

  return (
    <>
      <Navbar
        user={user}
        onLogout={logout}
        onCreateCommunity={() => setCreatingCommunity(true)}
        onUserUpdate={updateUser}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />
      <div className="layout">
        <Sidebar
          user={user}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onCreateCommunity={() => setCreatingCommunity(true)}
        />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/login" element={<Login onLogin={login} />} />
            <Route path="/register" element={<Register onLogin={login} />} />
            <Route path="/submit" element={<CreatePost />} />
            <Route path="/r/:name" element={<Community user={user} />} />
            <Route path="/post/:id" element={<PostPage user={user} />} />
            <Route path="/u/:username" element={<Profile user={user} onUserUpdate={updateUser} />} />
            <Route path="/search" element={<Search />} />
            <Route path="*" element={<p className="empty">Sorry, nobody on Feddit goes by that page.</p>} />
          </Routes>
        </main>
      </div>
      {creatingCommunity && <CreateCommunityModal onClose={() => setCreatingCommunity(false)} />}
      <Toast />
    </>
  );
}
