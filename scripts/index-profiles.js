const path = require("node:path");
const fs = require("node:fs");
const envPath = path.join(__dirname, "../.env");
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
for (const name of ["MONGODB_URI", "OPENAI_API_KEY", "QDRANT_URL"]) {
    if (!process.env[name]) throw new Error(`Missing environment variable: ${name}`);
}

const mongoose = require("mongoose");
const User = require("../src/models/user");
const { upsertProfile } = require("../src/services/rag");

async function main() {
    await mongoose.connect(process.env.MONGODB_URI);
    const users = await User.find().select("firstName lastName about skills");
    for (const user of users) {
        await upsertProfile(user);
        console.log(`Indexed profile ${user._id}`);
    }
    console.log(`Indexed ${users.length} profiles.`);
}

main().catch((err) => { console.error(err); process.exitCode = 1; }).finally(() => mongoose.disconnect());
