require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");

const MONGO_URI = process.env.MONGODB_URI;
const DATA_DIR = path.join(__dirname, "data");

async function main() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db("whatsapp");
  const messages = db.collection("processed_messages");

  // Load all JSON files from data directory
  const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith(".json"));

  for (const file of files) {
    const filePath = path.join(DATA_DIR, file);
    const content = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    // Assuming webhook payload has an array of messages
    // Adjust as per your sample payload format
    if (content.messages && Array.isArray(content.messages)) {
      for (const msg of content.messages) {
        const msgId = msg.id || msg._id || new ObjectId().toString();

        // Check if message already exists (using id)
        const exists = await messages.findOne({ id: msgId });
        if (!exists) {
          await messages.insertOne({
            id: msgId,
            wa_id: msg.from || msg.wa_id || msg.sender || "unknown",
            name: msg.name || "Unknown",
            text: msg.text || msg.body || "",
            timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
            status: msg.status || "sent",
            meta_msg_id: msg.meta_msg_id || null,
            outgoing: msg.outgoing || false
          });
          console.log(`Inserted message ${msgId}`);
        }
      }
    }

    // Process status updates (sent, delivered, read)
    if (content.statuses && Array.isArray(content.statuses)) {
      for (const statusPayload of content.statuses) {
        const metaId = statusPayload.id || statusPayload.meta_msg_id;
        if (metaId) {
          const filter = { id: metaId };
          const update = { $set: { status: statusPayload.status } };
          const res = await messages.updateOne(filter, update);
          if (res.modifiedCount > 0) {
            console.log(`Updated status for message ${metaId} to ${statusPayload.status}`);
          }
        }
      }
    }
  }

  await client.close();
  console.log("Payload processing done.");
}

main().catch(console.error);
