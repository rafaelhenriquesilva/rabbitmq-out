import { RabbitAdapter } from "./src/infra/adapters/rabbitAdapter.js";
import { s3Provider } from "./src/infra/providers/s3Provider.js";

const RABBIT_URL = process.env.RABBIT_URL || "amqp://localhost";
const QUEUE = process.env.QUEUE || "test-queue";
const INTERVAL = process.env.PRODUCER_INTERVAL || 5000; // 5s padrão

// 🔹 Conexões
const rabbit = new RabbitAdapter(RABBIT_URL, QUEUE);
const s3 = s3Provider

async function send(message) {
  try {
    const connected = await rabbit.connect();

    if (connected) {
      await rabbit.sendMessage(message);
      console.log("[Producer] Mensagem enviada para Rabbit:", message);
    } else {
      throw new Error("Rabbit fora do ar");
    }
  } catch (err) {
    console.warn("[Producer] Falha ao enviar para Rabbit, salvando no S3:", err.message);
    await s3.saveMessage(message);
  }
}

// 🔹 Loop de envio
setInterval(async () => {
  const message = { id: Date.now(), msg: "Hello World!" };
  await send(message);
}, INTERVAL);

console.log(`[Producer] Iniciado com intervalo de ${INTERVAL}ms`);
