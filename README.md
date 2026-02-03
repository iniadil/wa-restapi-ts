# WhatsApp Unofficial REST API

REST API untuk WhatsApp unofficial dengan dukungan multi-session/multi-device.

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Run development server (default port 3000)
pnpm dev

# Run on custom port
PORT=3001 pnpm dev

# Build for production
pnpm build

# Run production
pnpm start
```

## ⚙️ Configuration

Edit file `.env` untuk konfigurasi:

```env
PORT=3000
HOST=0.0.0.0
DATABASE_PATH=./data/sessions.db
API_KEY=your-secret-api-key  # Optional
WEBHOOK_URL=https://your-webhook.com/incoming  # Optional
```

## 📡 API Endpoints

### Health Check

```
GET /health
```

### Session Management

| Method   | Endpoint            | Description                        |
| -------- | ------------------- | ---------------------------------- |
| `POST`   | `/sessions`         | Create session dengan QR code      |
| `POST`   | `/sessions/pairing` | Create session dengan pairing code |
| `GET`    | `/sessions`         | Get semua session                  |
| `GET`    | `/sessions/:id`     | Get session by ID                  |
| `DELETE` | `/sessions/:id`     | Delete session                     |

### Messaging

| Method | Endpoint             | Description      |
| ------ | -------------------- | ---------------- |
| `POST` | `/messages/text`     | Kirim pesan teks |
| `POST` | `/messages/image`    | Kirim gambar     |
| `POST` | `/messages/video`    | Kirim video      |
| `POST` | `/messages/document` | Kirim dokumen    |
| `POST` | `/messages/voice`    | Kirim voice note |
| `POST` | `/messages/poll`     | Kirim poll       |

## 📝 API Examples

### Create Session (QR Code)

```bash
curl -X POST http://localhost:3000/sessions \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "device1"}'
```

Response:

```json
{
  "success": true,
  "data": {
    "sessionId": "device1",
    "qrCode": "data:image/png;base64,..."
  }
}
```

### Create Session (Pairing Code)

```bash
curl -X POST http://localhost:3000/sessions/pairing \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "device1", "phoneNumber": "6281234567890"}'
```

### Send Text Message

```bash
curl -X POST http://localhost:3000/messages/text \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "device1",
    "to": "6281234567890",
    "text": "Hello from API!"
  }'
```

### Send Image

```bash
curl -X POST http://localhost:3000/messages/image \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "device1",
    "to": "6281234567890",
    "media": "https://example.com/image.jpg",
    "caption": "Check this out!"
  }'
```

### Send Poll

```bash
curl -X POST http://localhost:3000/messages/poll \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "device1",
    "to": "6281234567890",
    "name": "What is your favorite color?",
    "values": ["Red", "Blue", "Green"],
    "selectableCount": 1
  }'
```

## 🔒 Authentication

Jika `API_KEY` di-set di `.env`, semua request harus menyertakan header:

```
X-API-Key: your-secret-api-key
```

## 🔔 Webhook

Jika `WEBHOOK_URL` di-set, setiap pesan masuk akan dikirim ke URL tersebut:

```json
{
  "sessionId": "device1",
  "from": "6281234567890@s.whatsapp.net",
  "message": { ... },
  "timestamp": 1234567890
}
```

## 📁 Project Structure

```
src/
├── index.ts              # Entry point
├── config/
│   └── env.ts            # Environment config
├── services/
│   └── whatsapp.ts       # WhatsApp service
├── routes/
│   ├── session.ts        # Session routes
│   └── message.ts        # Message routes
├── schemas/
│   ├── session.ts        # Session validation
│   └── message.ts        # Message validation
└── types/
    └── index.ts          # TypeScript types
```
