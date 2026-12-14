import mongoose from 'mongoose';
const MONGODB_URI = process.env.MONGODB_URI || '';
interface MongooseCache { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null; }
declare global { var mongooseCache: MongooseCache | undefined; }
const cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };
global.mongooseCache = cached;
export async function connectDB() {
  if (!MONGODB_URI || MONGODB_URI.includes('<username>')) throw new Error('Configure a valid MONGODB_URI in .env.local');
  if (cached.conn) return cached.conn;
  if (!cached.promise) cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  try { cached.conn = await cached.promise; } catch (err) { cached.promise = null; throw err; }
  return cached.conn;
}
