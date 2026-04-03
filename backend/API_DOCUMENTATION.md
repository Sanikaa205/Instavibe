# InstaVibe Backend API Documentation

## Base URL
`http://localhost:3000`

---

## 📸 EXISTING ENDPOINTS (Unchanged)

### 1. POST /upload
Upload a new post with optional music

**Request:**
- Form Data:
  - `file` (image file)
  - `username` (string, required)
  - `caption` (string)
  - `youtubeVideoId` (string, optional)
  - `songTitle` (string, optional)

**Response:**
```json
{
  "insertedId": "...",
  "acknowledged": true
}
```

---

### 2. GET /files
Fetch all posts or posts by specific user

**Query Parameters:**
- `username` (optional) - Filter posts by username

**Response:**
```json
[
  {
    "_id": "...",
    "username": "john",
    "caption": "My first post",
    "file_url": "...",
    "upload_time": "2026-04-03T...",
    "likes": [{ "username": "jane" }],
    "comments": [
      {
        "username": "jane",
        "text": "Nice!",
        "createdAt": "2026-04-03T..."
      }
    ]
  }
]
```

---

### 3. DELETE /delete/:id
Delete a post and its image

**Response:**
```json
{
  "deletedCount": 1,
  "acknowledged": true
}
```

---

### 4. GET /search-youtube
Search for songs on YouTube

**Query Parameters:**
- `q` (string, required) - Search query

**Response:**
```json
{
  "data": [
    {
      "videoId": "...",
      "title": "Song Title",
      "thumbnail": "...",
      "channel": "Artist Name"
    }
  ]
}
```

---

## 👍 NEW: LIKE SYSTEM

### POST /like/:postId
Add a like to a post

**URL Parameters:**
- `postId` (string, required) - MongoDB post ID

**Request Body:**
```json
{
  "username": "john"
}
```

**Response:**
```json
{
  "success": true,
  "likesCount": 5
}
```

**Error Responses:**
- 400: Username required / Already liked
- 404: Post not found
- 500: Failed to like post

---

### POST /unlike/:postId
Remove a like from a post

**URL Parameters:**
- `postId` (string, required) - MongoDB post ID

**Request Body:**
```json
{
  "username": "john"
}
```

**Response:**
```json
{
  "success": true,
  "likesCount": 4
}
```

---

## 💬 NEW: COMMENT SYSTEM

### POST /comment/:postId
Add a comment to a post

**URL Parameters:**
- `postId` (string, required) - MongoDB post ID

**Request Body:**
```json
{
  "username": "john",
  "text": "Amazing post!"
}
```

**Response:**
```json
{
  "success": true,
  "comments": [
    {
      "username": "john",
      "text": "Amazing post!",
      "createdAt": "2026-04-03T..."
    }
  ],
  "commentCount": 1
}
```

**Error Responses:**
- 400: Username required / Comment text required
- 404: Post not found
- 500: Failed to add comment

---

### GET /comments/:postId
Fetch all comments for a post

**URL Parameters:**
- `postId` (string, required) - MongoDB post ID

**Response:**
```json
{
  "success": true,
  "comments": [
    {
      "username": "john",
      "text": "Amazing post!",
      "createdAt": "2026-04-03T..."
    }
  ],
  "commentCount": 1
}
```

---

## 👤 NEW: PROFILE SYSTEM

### GET /profile/:username
Get user profile with statistics

**URL Parameters:**
- `username` (string, required) - Username

**Response:**
```json
{
  "success": true,
  "username": "john",
  "totalPosts": 5,
  "totalLikes": 42,
  "posts": [
    {
      "_id": "...",
      "username": "john",
      "caption": "My post",
      "file_url": "...",
      "upload_time": "2026-04-03T...",
      "likes": [
        { "username": "jane" },
        { "username": "mike" }
      ],
      "comments": [...]
    }
  ]
}
```

**Error Responses:**
- 400: Username required
- 500: Failed to fetch profile

---

## 🔄 BACKWARD COMPATIBILITY

✅ All existing fields and endpoints remain unchanged
✅ New `likes` and `comments` fields are optional
✅ Old posts without these fields continue to work
✅ No breaking changes to request/response formats

---

## 🗄️ DATABASE SCHEMA

### Post Document
```javascript
{
  _id: ObjectId,
  username: String,
  caption: String,
  file_url: String,
  file_name: String,
  upload_time: Date,
  youtubeVideoId: String (optional),
  songTitle: String (optional),
  likes: [
    {
      username: String
    }
  ],
  comments: [
    {
      username: String,
      text: String,
      createdAt: Date
    }
  ]
}
```

---

## ⚡ PERFORMANCE NOTES

- Likes array prevents duplicates before insertion
- Comments have timestamps for sorting
- Profile calculates stats on-the-fly from posts
- Uses efficient MongoDB queries ($push, $pull)
- Proper error handling and client cleanup

---

## 🧪 TESTING EXAMPLES

### Create a post
```bash
curl -X POST http://localhost:3000/upload \
  -F "file=@photo.jpg" \
  -F "username=john" \
  -F "caption=My first post"
```

### Like a post
```bash
curl -X POST http://localhost:3000/like/[POST_ID] \
  -H "Content-Type: application/json" \
  -d '{"username":"jane"}'
```

### Add a comment
```bash
curl -X POST http://localhost:3000/comment/[POST_ID] \
  -H "Content-Type: application/json" \
  -d '{"username":"jane","text":"Nice post!"}'
```

### Get profile
```bash
curl http://localhost:3000/profile/john
```
