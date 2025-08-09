require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

let db, messagesCollection;

async function connectDB() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  db = client.db("whatsapp");
  messagesCollection = db.collection("processed_messages");
  console.log("Connected to MongoDB");
}

connectDB().catch(console.error);

// Group messages by wa_id (phone number) to build chats list
async function getChats() {
  const agg = [
    {
      $sort: { timestamp: -1 }
    },
    {
      $group: {
        _id: "$wa_id",
        lastMessage: { $first: "$text" },
        lastTimestamp: { $first: "$timestamp" },
        name: { $first: "$name" }
      }
    },
    { $sort: { lastTimestamp: -1 } }
  ];
  return await messagesCollection.aggregate(agg).toArray();
}

// Get all messages for a specific chat user (wa_id)
async function getMessagesByWaId(wa_id) {
  return await messagesCollection.find({ wa_id }).sort({ timestamp: 1 }).toArray();
}

// API to get all chats
app.get("/chats", async (req, res) => {
  try {
    const chats = await getChats();
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API to get messages by chat (wa_id)
app.get("/chats/:wa_id", async (req, res) => {
  try {
    const wa_id = req.params.wa_id;
    const msgs = await getMessagesByWaId(wa_id);
    res.json(msgs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API to send new message (demo only, stores in DB but doesn't send externally)
app.post("/send", async (req, res) => {
  try {
    const { wa_id, name, text } = req.body;
    if (!wa_id || !text) return res.status(400).json({ error: "wa_id and text required" });

    const newMsg = {
      _id: new ObjectId(),
      wa_id,
      name: name || "Unknown",
      text,
      timestamp: new Date(),
      status: "sent",
      outgoing: true // flag outgoing message
    };
    await messagesCollection.insertOne(newMsg);
    
    // Notify clients via socket.io
    io.emit("new_message", newMsg);

    res.json(newMsg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
