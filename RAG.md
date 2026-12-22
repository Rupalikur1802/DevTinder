# Profile recommendations with RAG and Qdrant

This project uses public developer profile fields (`firstName`, `lastName`, `about`, and `skills`) as its retrieval corpus. MongoDB remains the source of truth; Qdrant stores embeddings and public profile metadata. OpenAI creates embeddings and writes a grounded explanation from retrieved profiles.

## Pipeline

1. **Prepare the document:** `profileText()` turns each profile into a compact searchable text string.
2. **Embed:** `text-embedding-3-small` converts the profile text or user query into a 1,536-number vector.
3. **Index:** the vector and safe public payload are upserted into the `devtinder_profiles` Qdrant collection. Profile edits and new signups attempt to keep their vectors current.
4. **Retrieve:** `POST /rag/recommendations` embeds the request and performs cosine similarity search in Qdrant. It excludes the signed-in user and removes profiles with an existing connection request.
5. **Augment:** retrieved candidate profiles and the user's request are sent to the chat model as context.
6. **Generate:** the model returns a short explanation and reasons in JSON. The API validates returned IDs against the retrieved set and loads the final public profile records from MongoDB.

## Run locally

1. Start Qdrant locally (Docker required):

   ```powershell
   docker run -p 6333:6333 -p 6334:6334 -v qdrant_storage:/qdrant/storage qdrant/qdrant
   ```

2. Add these values to `.env` (keep the API key private):

   ```dotenv
   OPENAI_API_KEY=...
   OPENAI_EMBEDDING_MODEL=text-embedding-3-small
   OPENAI_CHAT_MODEL=gpt-4o-mini
   QDRANT_URL=http://localhost:6333
   QDRANT_COLLECTION=devtinder_profiles
   # QDRANT_API_KEY is only needed when your Qdrant deployment requires it.
   ```

3. Backfill profiles already in MongoDB:

   ```powershell
   npm run rag:index
   ```

   The collection is created on the first indexing or search request. Re-running the script safely replaces each profile's point.

4. Start the app and call the authenticated endpoint using the login cookie:

   ```http
   POST http://localhost:7777/rag/recommendations
   Content-Type: application/json
   Cookie: token=<login token>

   { "query": "Find a React developer who likes building accessible products" }
   ```

The response contains a summary and recommendations with public profile details, a match reason, matching skills, and the vector similarity score. `QDRANT_URL` can point to Qdrant Cloud; set `QDRANT_API_KEY` for its API key.

## Files

- `src/services/rag.js`: embeddings, collection setup, indexing, retrieval, and generation.
- `src/routes/rag.js`: authenticated recommendation API.
- `scripts/index-profiles.js`: one-time/backfill indexer.
