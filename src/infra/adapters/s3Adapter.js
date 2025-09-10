import {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  GetObjectCommand,
  DeleteObjectCommand,
//   CreateBucketCommand,
} from "@aws-sdk/client-s3";

export class S3Adapter {
  constructor({ bucket, endpoint, region, accessKeyId, secretAccessKey }) {
    this.bucket = bucket;
    this.client = new S3Client({
      region,
      endpoint,
      forcePathStyle: true, // necessário para MinIO
      credentials: { accessKeyId, secretAccessKey },
    });
  }

//   async ensureBucket() {
//     try {
//       await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
//       console.log(`[S3Adapter] Bucket ${this.bucket} criado`);
//     } catch (err) {
//       if (err.Code === "BucketAlreadyOwnedByYou") {
//         console.log(`[S3Adapter] Bucket ${this.bucket} já existe`);
//       } else {
//         throw err;
//       }
//     }
//   }

  async saveMessage(message) {
    // await this.ensureBucket();
    const key = `${Date.now()}-${crypto.randomUUID()}.json`;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: JSON.stringify(message),
      })
    );
    console.log(`[S3Adapter] Mensagem salva no bucket ${this.bucket} -> ${key}`);
  }

  async listMessages() {
    const resp = await this.client.send(
      new ListObjectsV2Command({ Bucket: this.bucket })
    );
    return resp.Contents || [];
  }

  async getMessage(key) {
    const resp = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key })
    );
    return streamToString(resp.Body);
  }

  async deleteMessage(key) {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key })
    );
  }
}

function streamToString(stream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    stream.on("error", reject);
  });
}
