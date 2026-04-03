require("dotenv").config();
let express = require("express");
let multer = require("multer");
let { MongoClient, ObjectId } = require("mongodb");
let path = require("path");
let fs = require("fs");
let cors = require("cors");
let cloudinary = require("cloudinary").v2;
let{CloudinaryStorage}=require("multer-storage-cloudinary");

cloudinary.config({
    cloud_name: "dt8idf41p",
    api_key: "162552222985195",
    api_secret: "y1AvPNInmkgXv0jz3iXKZtgGwZI"
});

const app = express();
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use(cors());

const url = "mongodb://0.0.0.0:27017";

let storage = new CloudinaryStorage({cloudinary});
let dalal=multer({storage});

app.post("/upload",dalal.single("file"),(req,res)=>{
    let client = new MongoClient(url);
    let db=client.db("insta");
    let collection=db.collection("photos");
    
    let obj={
        username:req.body.username,
        caption:req.body.caption,
        file_url:req.file.path,
        file_name:req.file.filename,
        upload_time:new Date(),
        likes: [],
        comments: []
    };
    
    // Add optional music fields if provided
    if(req.body.youtubeVideoId) {
        obj.youtubeVideoId = req.body.youtubeVideoId;
    }
    if(req.body.songTitle) {
        obj.songTitle = req.body.songTitle;
    }

collection.insertOne(obj)
.then((result)=>{res.send(result)})
.catch((err)=>{res.send(err)})

});

app.get("/files", (req, res) => {
  let client = new MongoClient(url);
  let username=req.query.username;
  let obj=username?{username}:{};
      let db = client.db("insta");
      let collec= db.collection("photos");
      collec.find(obj).toArray()
    .then((result) => res.json(result))
    .catch((err) => {
      res.send(err);
    })
});

app.delete("/delete/:id",(req,res)=>{
  let client = new MongoClient(url);
  let db = client.db("insta");
  let collec = db.collection("photos");
  let id = req.params.id;
  let _id = new ObjectId(id);
  collec.findOne({_id})
  .then((obj)=>{
    cloudinary.uploader.destroy(obj.file_name);
    return collec.deleteOne({_id})
  })
  .then((result)=>res.send(result))
  .catch((err)=> res.send(err));
});

// YouTube Music Search API
app.get("/search-youtube", async (req, res) => {
  const query = req.query.q;
  const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

  if (!YOUTUBE_API_KEY) {
    console.error("ERROR: YOUTUBE_API_KEY not set in .env file");
    return res.status(500).json({ error: "YouTube API key not configured", data: [] });
  }

  if (!query || !query.trim()) {
    return res.json({ data: [] });
  }

  try {
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=${encodeURIComponent(query)}&maxResults=8&key=${YOUTUBE_API_KEY}`;
    const response = await fetch(searchUrl);
    
    if (!response.ok) {
      console.error(`YouTube API error: ${response.status}`);
      return res.status(500).json({ error: "YouTube API error", data: [] });
    }

    const data = await response.json();
    
    if (!data.items) {
      return res.json({ data: [] });
    }

    const transformedData = {
      data: data.items.map((item) => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.medium.url,
        channel: item.snippet.channelTitle,
      })),
    };

    res.json(transformedData);
  } catch (error) {
    console.error("YouTube search error:", error);
    res.status(500).json({ error: "Failed to search YouTube", data: [] });
  }
});

// ========== LIKE SYSTEM ==========

// Like a post
app.post("/like/:postId", async (req, res) => {
  const { username } = req.body;
  
  if (!username || !username.trim()) {
    return res.status(400).json({ success: false, error: "Username required" });
  }

  const client = new MongoClient(url);
  const db = client.db("insta");
  const collection = db.collection("photos");
  const postId = new ObjectId(req.params.postId);

  try {
    // Find post and check if user already liked it
    const post = await collection.findOne({ _id: postId });
    
    if (!post) {
      return res.status(404).json({ success: false, error: "Post not found" });
    }

    // Check if user already liked
    const alreadyLiked = post.likes && post.likes.some(like => like.username === username);
    
    if (alreadyLiked) {
      return res.status(400).json({ success: false, error: "Already liked" });
    }

    // Add like
    const result = await collection.updateOne(
      { _id: postId },
      { $push: { likes: { username } } }
    );

    const updatedPost = await collection.findOne({ _id: postId });
    res.json({ success: true, likesCount: updatedPost.likes.length });
  } catch (error) {
    console.error("Like error:", error);
    res.status(500).json({ success: false, error: "Failed to like post" });
  } finally {
    await client.close();
  }
});

// Unlike a post
app.post("/unlike/:postId", async (req, res) => {
  const { username } = req.body;
  
  if (!username || !username.trim()) {
    return res.status(400).json({ success: false, error: "Username required" });
  }

  const client = new MongoClient(url);
  const db = client.db("insta");
  const collection = db.collection("photos");
  const postId = new ObjectId(req.params.postId);

  try {
    const post = await collection.findOne({ _id: postId });
    
    if (!post) {
      return res.status(404).json({ success: false, error: "Post not found" });
    }

    // Remove like
    await collection.updateOne(
      { _id: postId },
      { $pull: { likes: { username } } }
    );

    const updatedPost = await collection.findOne({ _id: postId });
    res.json({ success: true, likesCount: updatedPost.likes.length });
  } catch (error) {
    console.error("Unlike error:", error);
    res.status(500).json({ success: false, error: "Failed to unlike post" });
  } finally {
    await client.close();
  }
});

// ========== COMMENT SYSTEM ==========

// Add comment to post
app.post("/comment/:postId", async (req, res) => {
  const { username, text } = req.body;
  
  if (!username || !username.trim()) {
    return res.status(400).json({ success: false, error: "Username required" });
  }
  
  if (!text || !text.trim()) {
    return res.status(400).json({ success: false, error: "Comment text required" });
  }

  const client = new MongoClient(url);
  const db = client.db("insta");
  const collection = db.collection("photos");
  const postId = new ObjectId(req.params.postId);

  try {
    const post = await collection.findOne({ _id: postId });
    
    if (!post) {
      return res.status(404).json({ success: false, error: "Post not found" });
    }

    const newComment = {
      username,
      text: text.trim(),
      createdAt: new Date()
    };

    // Add comment
    await collection.updateOne(
      { _id: postId },
      { $push: { comments: newComment } }
    );

    const updatedPost = await collection.findOne({ _id: postId });
    res.json({ 
      success: true, 
      comments: updatedPost.comments || [],
      commentCount: (updatedPost.comments || []).length 
    });
  } catch (error) {
    console.error("Comment error:", error);
    res.status(500).json({ success: false, error: "Failed to add comment" });
  } finally {
    await client.close();
  }
});

// Get all comments for a post
app.get("/comments/:postId", async (req, res) => {
  const client = new MongoClient(url);
  const db = client.db("insta");
  const collection = db.collection("photos");
  const postId = new ObjectId(req.params.postId);

  try {
    const post = await collection.findOne({ _id: postId });
    
    if (!post) {
      return res.status(404).json({ success: false, error: "Post not found" });
    }

    res.json({ 
      success: true, 
      comments: post.comments || [],
      commentCount: (post.comments || []).length 
    });
  } catch (error) {
    console.error("Get comments error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch comments" });
  } finally {
    await client.close();
  }
});

// ========== PROFILE SYSTEM ==========

// Get user profile with statistics
app.get("/profile/:username", async (req, res) => {
  const { username } = req.params;
  
  if (!username || !username.trim()) {
    return res.status(400).json({ success: false, error: "Username required" });
  }

  const client = new MongoClient(url);
  const db = client.db("insta");
  const collection = db.collection("photos");

  try {
    // Get all posts by user
    const posts = await collection.find({ username }).toArray();

    if (posts.length === 0) {
      return res.json({
        username,
        totalPosts: 0,
        totalLikes: 0,
        posts: []
      });
    }

    // Calculate total likes received
    const totalLikes = posts.reduce((sum, post) => {
      return sum + (post.likes ? post.likes.length : 0);
    }, 0);

    res.json({
      success: true,
      username,
      totalPosts: posts.length,
      totalLikes,
      posts
    });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch profile" });
  } finally {
    await client.close();
  }
});

app.listen(3000, () => {
  console.log("✅ InstaVibe Backend running on http://localhost:3000");
});
