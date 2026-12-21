# API Documentation

Base URL: `http://localhost:5000/api`. All requests and responses are JSON.

**Auth:** after login or sign-up the server returns a `token`. The frontend sends it in the `Authorization` header.
🔒 = login required.

Server: `server/index.js` (Express). Each group below lives in its own file in `server/routes/`. Post and comment ids are MongoDB ObjectIds (24-character strings).

Import `feddit.postman_collection.json` into Postman to try every endpoint.

## Accounts

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| POST | `/register` | `{ username, email, password }` | `{ token, user }` |
| POST | `/login` | `{ login, password }` (username or email) | `{ token, user }` |
| POST | `/logout` 🔒 | — | `{ message }` |

## Users

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| GET | `/users/:username` | — | Profile + `karma` + `postCount` |
| GET | `/users/:username/posts?sort=&page=` | — | `{ posts, hasMore }` |
| PUT | `/users/me` 🔒 | `{ displayName?, bio?, avatar? }` | Updated profile |

## Communities

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| GET | `/communities` | — | Top 5 communities by members |
| GET | `/communities/joined` 🔒 | — | Communities I joined |
| POST | `/communities` 🔒 | `{ name, description, topics, type }` | New community |
| GET | `/communities/:name` | — | Community + `memberCount` + `isMember` |
| PUT | `/communities/:name` 🔒 moderator | `{ icon?, rules? }` | Updated community |
| POST | `/communities/:name/join` 🔒 | — | `{ isMember, memberCount }` |
| POST | `/communities/:name/leave` 🔒 | — | `{ isMember, memberCount }` |
| GET | `/communities/:name/posts?sort=&page=` | — | `{ posts, hasMore }` |

## Posts

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| GET | `/feed?sort=new\|top&page=1&all=true` | — | `{ posts, hasMore }` (joined communities, or all) |
| POST | `/posts` 🔒 | `{ community, title, body }` | New post |
| GET | `/posts/:id` | — | Post + `score` + `myVote` + `moderator` |
| PUT | `/posts/:id` 🔒 author | `{ body }` | Updated post |
| DELETE | `/posts/:id` 🔒 author or moderator | — | `{ message }` |
| POST | `/posts/:id/vote` 🔒 | `{ value: 1 \| -1 \| 0 }` | `{ score, myVote }` |
| POST | `/posts/:id/summary` | — | `{ summary }` from Google Gemini, saved on the post until it is edited |

## Comments

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| GET | `/posts/:id/comments` | — | All comments of the post (flat list with `parentId`) |
| POST | `/posts/:id/comments` 🔒 | `{ body, parentId? }` | New comment |
| PUT | `/comments/:id` 🔒 author | `{ body }` | Updated comment |
| DELETE | `/comments/:id` 🔒 author or moderator | — | Comment with body "[deleted]" / "[removed]" |
| POST | `/comments/:id/vote` 🔒 | `{ value: 1 \| -1 \| 0 }` | `{ score, myVote }` |

## Search

| Method | Endpoint | Returns |
|---|---|---|
| GET | `/search?q=text` | `{ communities, users }` |

## Errors

Errors return a status code and `{ "message": "..." }`:

| Code | Meaning |
|---|---|
| 400 | Invalid input |
| 401 | Not logged in |
| 403 | Not allowed (not the author or moderator) |
| 404 | Not found |
| 409 | Already exists (username, email, community name) |
| 500 | Server or database error |
