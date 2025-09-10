import { RabbitAdapter } from "./src/infra/adapters/rabbitAdapter.js";
import { s3Provider } from "./src/infra/providers/s3Provider.js";

const RABBIT_URL = process.env.RABBIT_URL || "amqp://localhost";
const QUEUE = process.env.QUEUE || "test-queue";
const IS_DEV = process.env.NODE_ENV !== "production";
const RETRY_INTERVAL = IS_DEV ? 60_000 : 600_000; // 1min dev / 10min prod

const rabbit = new RabbitAdapter(RABBIT_URL, QUEUE);
const s3 = s3Provider

async function processMessages() {
  const connected = await rabbit.connect();

  if (!connected) {
    console.warn(`[S3Consumer] RabbitMQ indisponível, tentando novamente em ${RETRY_INTERVAL / 1000}s...`);
    setTimeout(processMessages, RETRY_INTERVAL);
    return;
  }

  console.log("[S3Consumer] RabbitMQ disponível, iniciando reprocessamento...");

  const objects = await s3.listMessages();

  if (!objects.length) {
    console.log("[S3Consumer] Nenhuma mensagem pendente no S3.");
    setTimeout(processMessages, RETRY_INTERVAL);
    return;
  }

  for (const obj of objects) {
    try {
      const body = await s3.getMessage(obj.Key);
      const json = JSON.parse(body);

      await rabbit.sendMessage(json.payload ?? json);
      await s3.deleteMessage(obj.Key);

      console.log(`[S3Consumer] Mensagem reenviada e removida do S3: ${obj.Key}`);
    } catch (err) {
      console.warn(`[S3Consumer] Falha ao processar ${obj.Key}:`, err.message);
    }
  }

  // Depois de processar tudo, agenda próxima execução
  setTimeout(processMessages, RETRY_INTERVAL);
}

// 🔹 Start
(async () => {
  console.log("[S3Consumer] Iniciado");
  processMessages();
})();
