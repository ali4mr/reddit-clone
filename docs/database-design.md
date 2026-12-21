# Database Design

Database: **MongoDB** (NoSQL, documents), accessed with **Mongoose**. Each collection has a schema in `server/models/`.

## Diagram

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "logged in as"
    USERS ||--o{ COMMUNITIES : "creates (moderator)"
    USERS }o--o{ COMMUNITIES : "member of"
    USERS ||--o{ POSTS : writes
    USERS ||--o{ COMMENTS : writes
    COMMUNITIES ||--o{ POSTS : contains
    POSTS ||--o{ COMMENTS : has
    COMMENTS ||--o{ COMMENTS : "replies to"

    USERS {
        ObjectId _id
        String username "unique"
        String email "unique"
        String password "SHA-256 hash"
        String displayName
        String bio
        String avatar "image data"
        Date createdAt
    }
    SESSIONS {
        ObjectId _id
        String token "unique, random"
        String username FK
        Date createdAt
    }
    COMMUNITIES {
        ObjectId _id
        String name "unique, lowercase"
        String description
        String[] topics
        String type "public | restricted"
        String icon
        Object[] rules "title, description"
        String creator FK "moderator username"
        String[] members FK "usernames"
        Date createdAt
    }
    POSTS {
        ObjectId _id
        String title "max 300"
        String body
        String image "base64, optional"
        String author FK "username"
        String community FK "community name"
        Map votes "username to 1 or -1"
        Boolean edited
        String summary "saved AI summary"
        Date createdAt
    }
    COMMENTS {
        ObjectId _id
        ObjectId postId FK
        ObjectId parentId FK "null if top level"
        String author FK "username"
        String body
        Map votes "username to 1 or -1"
        Boolean edited
        Boolean deleted
        Date createdAt
    }
```

## Collections

| Collection | Model file | Purpose |
|---|---|---|
| users | `User.js` | Accounts and profiles |
| sessions | `Session.js` | Login tokens (one per login) |
| communities | `Community.js` | Communities, their rules and members |
| posts | `Post.js` | Posts and their votes |
| comments | `Comment.js` | Comments, replies and their votes |

## Design decisions

- **One vote per user:** `votes` is a map keyed by username, so a user can have only one vote on an item. Voting runs one atomic MongoDB update (`$set` or `$unset` on `votes.<username>`), so two votes arriving at the same moment can't overwrite each other. The score is always calculated from the votes, so it can never get out of sync.
- **Nested comments:** each comment stores `parentId`. The page builds the tree by grouping comments by `parentId`.
- **Usernames and community names as references:** they never change, so posts can show them without extra lookups. Comments use real ObjectId references to their post and parent comment.
- **Joining a community** uses `$addToSet` (adds only if missing) and leaving uses `$pull`, so a member can't be added twice.
- **Deleted comments are kept** as "[deleted]" or "[removed]" so their replies stay visible, like Reddit.
- **createdAt** is added automatically by Mongoose `timestamps`.
