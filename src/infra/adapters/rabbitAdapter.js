import amqplib from "amqplib";

export class RabbitAdapter {
  constructor(url, queue) {
    this.url = url;
    this.queue = queue;
    this.conn = null;
    this.channel = null;
  }

  async connect() {
    try {
      this.conn = await amqplib.connect(this.url);
      this.channel = await this.conn.createChannel();
      await this.channel.assertQueue(this.queue, { durable: true });
      console.log("[Rabbit] Conectado com sucesso");
      return true;
    } catch (err) {
      console.warn("[Rabbit] Falha ao conectar:", err.message);
      this.conn = null;
      this.channel = null;
      return false;
    }
  }

  async isConnected() {
    return this.conn && this.channel;
  }

  async sendMessage(message) {
    if (!this.channel) {
      throw new Error("[Rabbit] Canal não disponível");
    }
    await this.channel.sendToQueue(this.queue, Buffer.from(JSON.stringify(message)), {
      persistent: true,
    });
  }

  async close() {
    await this.channel?.close();
    await this.conn?.close();
    this.channel = null;
    this.conn = null;
  }
}
