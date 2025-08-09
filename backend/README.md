const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Message = require('./models/Message');

mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://<user>:<pass>@cluster.mongodb.net/whatsapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error(err));

const payloadDir = path.join(__dirname, 'payloads'); // unzip sample payloads here
const files = fs.readdirSync(payloadDir);

(async () => {
  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(payloadDir, file), 'utf8'));

    if (data.messages) {
      for (const msg of data.messages) {
        await Message.updateOne(
          { id: msg.id },
          {
            $setOnInsert: {
              wa_id: msg.from,
              name: msg.name || "Unknown",
              text: msg.text?.body || "",
              id: msg.id,
              meta_msg_id: msg.context?.id || null,
              timestamp: new Date(msg.timestamp * 1000)
            }
          },
          { upsert: true }
        );
      }
    }

    if (data.statuses) {
      for (const st of data.statuses) {
        await Message.updateOne(
          { id: st.id },
          { $set: { status: st.status } }
        );
      }
    }
  }
  console.log("✅ Payload processing complete");
  process.exit();
})();
