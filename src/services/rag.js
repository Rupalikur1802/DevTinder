const QDRANT_URL = () => (process.env.QDRANT_URL || "http://localhost:6333").replace(/\/$/, "");
const COLLECTION = () => process.env.QDRANT_COLLECTION || "devtinder_profiles";
const EMBEDDING_MODEL = process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";
const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
const VECTOR_SIZE = 1536;

function requireConfig() {
    for (const name of ["OPENAI_API_KEY", "QDRANT_URL"]) {
        if (!process.env[name]) throw new Error(`Missing environment variable: ${name}`);
    }
}

async function request(url, options = {}) {
    const response = await fetch(url, options);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.status?.error || body.error?.message || `Service request failed (${response.status})`);
    return body;
}

async function embed(text) {
    requireConfig();
    const result = await request("https://api.openai.com/v1/embeddings", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: EMBEDDING_MODEL, input: text }),
    });
    return result.data[0].embedding;
}

async function ensureCollection() {
    requireConfig();
    const headers = { "Content-Type": "application/json", ...(process.env.QDRANT_API_KEY ? { "api-key": process.env.QDRANT_API_KEY } : {}) };
    const url = `${QDRANT_URL()}/collections/${encodeURIComponent(COLLECTION())}`;
    const check = await fetch(url, { headers });
    if (check.status === 404) {
        await request(url, { method: "PUT", headers, body: JSON.stringify({ vectors: { size: VECTOR_SIZE, distance: "Cosine" } }) });
    } else if (!check.ok) {
        throw new Error(`Qdrant collection check failed (${check.status})`);
    }
}

function profileText(user) {
    return `${user.firstName || ""} ${user.lastName || ""}. About: ${user.about || ""}. Skills: ${(user.skills || []).join(", ")}.`;
}

async function upsertProfile(user) {
    const id = user._id.toString();
    // Qdrant point IDs must be unsigned integers or UUIDs; preserve the ObjectId
    // in payload and encode its 24 hex digits as a deterministic UUID.
    const pointId = `00000000-${id.slice(0, 4)}-${id.slice(4, 8)}-${id.slice(8, 12)}-${id.slice(12)}`;
    const vector = await embed(profileText(user));
    await ensureCollection();
    const headers = { "Content-Type": "application/json", ...(process.env.QDRANT_API_KEY ? { "api-key": process.env.QDRANT_API_KEY } : {}) };
    await request(`${QDRANT_URL()}/collections/${encodeURIComponent(COLLECTION())}/points?wait=true`, {
        method: "PUT", headers,
        body: JSON.stringify({ points: [{ id: pointId, vector, payload: { userId: id, firstName: user.firstName, lastName: user.lastName || "", about: user.about || "", skills: user.skills || [], text: profileText(user) } }] }),
    });
}

async function searchProfiles(query, excludeUserId, limit = 8) {
    const vector = await embed(query);
    await ensureCollection();
    const headers = { "Content-Type": "application/json", ...(process.env.QDRANT_API_KEY ? { "api-key": process.env.QDRANT_API_KEY } : {}) };
    const result = await request(`${QDRANT_URL()}/collections/${encodeURIComponent(COLLECTION())}/points/search`, {
        method: "POST", headers,
        body: JSON.stringify({ vector, limit, with_payload: true, filter: { must_not: [{ key: "userId", match: { value: excludeUserId.toString() } }] } }),
    });
    return result.result || [];
}

async function generateAnswer(query, currentProfile, matches) {
    requireConfig();
    const context = matches.map((match) => ({
        id: match.payload.userId,
        name: `${match.payload.firstName} ${match.payload.lastName}`.trim(),
        about: match.payload.about,
        skills: match.payload.skills,
        relevance: Number(match.score.toFixed(4)),
    }));
    const result = await request("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
            model: CHAT_MODEL,
            temperature: 0.2,
            messages: [
                { role: "system", content: "You help developers discover relevant connections on DevTinder. Use only the supplied candidate context. Return valid JSON with keys summary (string) and recommendations (array of objects with userId, reason, matchingSkills array). Never invent candidate details or expose private data." },
                { role: "user", content: JSON.stringify({ request: query, currentDeveloper: currentProfile, candidates: context }) },
            ],
            response_format: { type: "json_object" },
        }),
    });
    return JSON.parse(result.choices[0].message.content);
}

module.exports = { upsertProfile, searchProfiles, generateAnswer };
