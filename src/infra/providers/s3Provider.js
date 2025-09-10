import { S3Adapter } from "../adapters/s3Adapter.js";
export const s3Provider = new S3Adapter({
  bucket: "fallback-messages",
  endpoint: process.env.S3_ENDPOINT || "http://localhost:9000",
  region: process.env.AWS_REGION || "us-east-1",
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "minioadmin",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "minioadmin",
});
