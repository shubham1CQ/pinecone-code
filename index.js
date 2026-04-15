import { Pinecone } from '@pinecone-database/pinecone';
import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();


const pc = new Pinecone({ apiKey: process.env.PINE_KEY });
const openai = new OpenAI({ apiKey: process.env.OPEN_API_KEY });

const indexName = 'developer-quickstart-js';

import mongoose from 'mongoose';
import User from './model/User.js';

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}


function buildChunkText(user) {
  return `
Name: ${user.basicDetails?.firstName} ${user.basicDetails?.secondName}
Username: ${user.userName}
Email: ${user.basicDetails.email}

Location:
City: ${user.basicDetails?.city}
Birth City: ${user.earlyLifeData?.birthCity}
Hometown: ${user.earlyLifeData?.hometownCity}

Role:
${user.basicDetails?.currentRole}
Organization: ${user.basicDetails?.currentOrganization}

Introduction:
${user.basicDetails?.introduction}

Quote:
${user.basicDetails?.quote}

Joy:
${user.basicDetails?.joy}

------------------------
CURRENT LIFE
------------------------
${user.currentLifeData?.currentLifeSummary}

Cities:
${user.currentLifeData?.currentCities?.join(", ")}

Organizations:
${user.currentLifeData?.currentOrganizations
  ?.map(org => `${org.name} (${org.role})`)
  .join(", ")}

------------------------
PROFESSIONAL LIFE
------------------------
First Job:
${user.professionalLifeData?.firstJob?.companyName}

Roles:
${user.professionalLifeData?.firstJob?.roles?.join(", ")}

Other Jobs:
${user.professionalLifeData?.subsequentJobs
  ?.map(job => `${job.companyName}: ${job.roles.join(", ")}`)
  .join(" | ")}

Summary:
${user.professionalLifeData?.professionalLifeSummary}

------------------------
EARLY LIFE
------------------------
Schools:
${user.earlyLifeData?.schools
  ?.map(s => `${s.name} (${s.location})`)
  .join(", ")}

Universities:
${user.earlyLifeData?.universities
  ?.map(u => `${u.name} - ${u.course}`)
  .join(", ")}

Summary:
${user.earlyLifeData?.earlyLifeSummary}
`;
}

async function ensureIndex() {
  const existing = await pc.listIndexes();
  const exists = existing.indexes?.some(i => i.name === indexName);

  if (!exists) {
    await pc.createIndex({
      name: indexName,
      dimension: 1536,
      metric: 'cosine',
      spec: {
        serverless: {
          cloud: 'aws',
          region: 'us-east-1'
        }
      }
    });
    await new Promise(r => setTimeout(r, 10000));
  }
}

async function main() {
await connectDB();

  console.log('Connected to DB:', mongoose.connection.db.databaseName);
  
  // Total users count
  const totalUsers = await User.countDocuments();
  console.log(`Total users in DB: ${totalUsers}`);
  
  await ensureIndex();
  const index = pc.index(indexName);

  // Fetch users with displayStatus: true
  const users = await User.find({ displayStatus: true }).lean();
  console.log(`Filtered users (displayStatus: true): ${users.length}`);
  console.log(`Found ${users.length} users to process`);

  let successCount = 0;
  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    try {
      const text = buildChunkText(user);
      const embedding = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: text
      });

      console.log(`Processing user ${i+1}/${users.length}: ${user.basicDetails?.firstName} ${user.basicDetails?.secondName} (${user._id})`);
      console.log("Token usage:", embedding.usage.prompt_tokens, "total:", embedding.usage.total_tokens);

      const vector = embedding.data[0].embedding;

      await index.upsert([{
        id: user._id.toString(),
        values: vector,
        metadata: {
          text,
          name: `${user.basicDetails?.firstName} ${user.basicDetails?.secondName}`,
          email: user.basicDetails?.email,
          city: user.basicDetails?.city,
          role: user.basicDetails?.currentRole,
          organization: user.basicDetails?.currentOrganization,
          type: "user-profile"
        }
      }]);
      successCount++;
    } catch (error) {
      console.error(`Error processing user ${user._id}:`, error.message);
    }
  }

  await mongoose.connection.close();
  console.log(`Processed ${successCount}/${users.length} users successfully`);
}


const queryText = `
Find a detailed professional profile of a software engineer or product engineer 
who is currently working in a tech company and may also be involved in mentoring.

The person should have experience in companies like Infosys or Tata Consultancy Services 
and possibly worked in roles like full stack developer, software developer, or client support engineer.

The profile may include someone who is currently associated with organizations like Microsoft 
or is working as a tech mentor remotely.

The person may be based in Indian cities such as Bangalore, Chandigarh, Mumbai, Hyderabad, or Pune 
and may have a lifestyle involving travel between cities.

The candidate likely has a background in computer science, possibly studied at universities 
like Amity University or IIIT Hyderabad, and has early education in cities like Dehradun.

The profile should include personal traits such as:
- interest in innovation and growth
- strong work ethic
- involvement in learning and mentoring
- interest in technology and software development

The person may also have a detailed life story including early life, professional journey, 
and current lifestyle, along with personal interests like reading, traveling, or outdoor activities.

Return the most relevant matching user profile with full context.
`;

async function maina() {
  const index = pc.index(indexName);


  // 🔥 Only generate query embedding
  const queryEmbedding = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: "live in jaipur"
  });

  console.log("Token usage:");
  console.log("Prompt tokens:", queryEmbedding.usage.prompt_tokens);
  console.log("Total tokens:", queryEmbedding.usage.total_tokens);
  // console.log("Query embedding:", queryEmbedding.data[0].embedding);
  // 🔍 ONLY SEARCH
  const results = await index.query({
    topK: 3,
    vector: queryEmbedding.data[0].embedding,
    includeMetadata: true
  });

  // ✅ Return ID + score
const matches = results.matches.map(match => ({
  id: match.id,        // your OID
  score: match.score   // similarity score
}));

console.log("Matches:", matches);
}

// main();
maina();
