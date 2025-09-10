# RabbitMQ + S3 Fallback POC

## 🚀 Objetivo

Esta POC demonstra uma **estratégia de fallback de mensageria** para garantir que **nenhuma mensagem seja perdida** caso o RabbitMQ fique indisponível.

Fluxo principal:

1. O **Producer** envia mensagens para o RabbitMQ.  
2. Se o RabbitMQ estiver **fora do ar**, as mensagens são salvas no **bucket `fallback-messages` do MinIO**.  
3. O **S3 Consumer** monitora o bucket:  
   - Periodicamente tenta conectar no RabbitMQ.  
   - Quando o RabbitMQ volta, lê todas as mensagens do bucket e publica na fila.  
   - Remove as mensagens processadas do S3.

> Isso garante que, mesmo em quedas do RabbitMQ, nenhuma mensagem seja perdida e o sistema continue consistente.

---

## 🛠 Tecnologias

- Node.js (ESModules)  
- RabbitMQ (fila de mensagens)  
- MinIO (S3 compatível, simula armazenamento de fallback)  
- Docker / docker-compose  

---

## 🗂 Estrutura do projeto

├── adapters
│ ├── rabbitAdapter.js # Conexão e envio para RabbitMQ
│ └── s3Adapter.js # Conexão e operações com MinIO/S3
├── producer.js # Producer com fallback para S3
├── s3-consumer.js # Consumer que reprocessa mensagens do S3
├── package.json
└── docker-compose.yml

## ⚡ Como usar

### 1. Subir RabbitMQ e MinIO

```bash
docker-compose up
```
- RabbitMQ: http://localhost:15672 (usuário/senha padrão guest/guest)

- MinIO: http://localhost:9000 (usuário/senha padrão minioadmin/minioadmin)

- Bucket criado automaticamente: fallback-messages

2. Rodar o Producer
npm run producer


Envia mensagens a cada 5 segundos para RabbitMQ.

Se RabbitMQ cair, salva as mensagens no MinIO.

3. Rodar o S3 Consumer
npm run s3:consumer


Monitora o bucket fallback-messages.

Tenta reconectar ao RabbitMQ a cada 1 minuto (em dev) ou 10 minutos (em prod).

Quando RabbitMQ estiver disponível, reprocessa todas as mensagens do S3.

4. Scripts do package.json
"scripts": {
  "test": "echo \"Error: no test specified\" && exit 1",
  "producer": "node producer.js",
  "s3:consumer": "node s3-consumer.js"
}

✅ Benefícios

- Zero perda de mensagens durante falhas do RabbitMQ.

- Reprocessamento automático das mensagens armazenadas no S3.

- Estrutura modular usando adapters (rabbitAdapter e s3Adapter).

- Facilita migração futura para outros backends de mensageria ou storage.