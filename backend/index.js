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
        upload_time:new Date()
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

app.listen(3000, () => {
  console.log("✅ InstaVibe Backend running on http://localhost:3000");
});
