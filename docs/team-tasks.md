# Team Contributions

Feddit — Web Development course project, Idea 1. Six members, each owning one feature from frontend to backend.

| # | Member | Feature | Branch |
|---|---|---|---|
| 1 | Ahmed Tamer Shahin | Layout, styling and app setup | `member1-layout-setup` |
| 2 | Marwan Khattab | Accounts, profiles and navigation | `member2-accounts-navigation` |
| 3 | Aley Derbala | Communities and moderation | `member3-communities` |
| 4 | Ali Amr | Posts and post lists | `member4-posts` |
| 5 | Mohamed Fouad | Feed, search, voting, API connection and demo data | pushed to `main` |
| 6 | Aley Abdelkader | Post details, comments and AI summaries | `member6-post-details-comments-ai` |

## Files per member

### 1 — Ahmed Tamer Shahin: Layout, styling and setup
- **Frontend:** `client/index.html`, `client/vite.config.js`, `client/src/main.jsx`, `client/src/App.jsx`, `client/src/index.css`, `client/src/components/Icons.jsx`, `Toast.jsx`, `ConfirmDialog.jsx`
- **Backend:** `server/index.js`, `server/.env.example`
- **Docs:** `README.md`, `docs/database-design.md`, `.gitignore`

### 2 — Marwan Khattab: Accounts, profiles and navigation
- **Frontend:** `client/src/pages/Login.jsx`, `Register.jsx`, `Profile.jsx`, `client/src/components/Navbar.jsx`, `Avatar.jsx`, `ImageUpload.jsx`, `client/src/image.js`
- **Backend:** `server/models/User.js`, `server/models/Session.js`, `server/middleware/auth.js`, `server/routes/auth.js`, `server/routes/users.js`

### 3 — Aley Derbala: Communities and moderation
- **Frontend:** `client/src/pages/Community.jsx`, `client/src/components/Sidebar.jsx`, `CreateCommunityModal.jsx`, `CommunityIcon.jsx`, `RulesBox.jsx`
- **Backend:** `server/models/Community.js`, `server/routes/communities.js`

### 4 — Ali Amr: Posts and post lists
- **Frontend:** `client/src/pages/CreatePost.jsx`, `client/src/components/PostCard.jsx`, `PostList.jsx`
- **Backend:** `server/models/Post.js`, `server/routes/posts.js`, `server/helpers.js` (post formatting, sorting and paging)


### 5 — Mohamed Fouad: Feed, search, voting and API connection
- **Frontend:** `client/src/pages/Home.jsx`, `Search.jsx`, `client/src/components/Votes.jsx`, `client/src/api.js`, `client/package.json`
- **Backend:** `server/db.js`, `server/routes/feed.js`, `server/routes/search.js`, `server/routes/votes.js`, `server/seed.js`, `server/seedData.js`, `server/package.json`
- **Docs:** `docs/api.md`, `docs/feddit.postman_collection.json`

### 6 — Aley Abdelkader: Post details, comments and AI
- **Frontend:** `client/src/pages/PostPage.jsx`, `client/src/components/Comment.jsx`
- **Backend:** `server/models/Comment.js`, `server/routes/comments.js`, `server/routes/summary.js` (OpenAI summaries in English and Arabic, saved on the post)


