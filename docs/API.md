# API Documentation

## 🌐 Base URL

**Development**: `http://localhost:3000/api`  
**Production**: `https://your-domain.com/api`

---

## 🔐 Authentication

### Dashboard (JWT)

All dashboard API routes require JWT authentication via Bearer token.

```http
Authorization: Bearer <jwt_token>
```

**JWT Payload Structure:**
```json
{
  "tenant_id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "tenant@example.com",
  "iat": 1234567890,
  "exp": 1234657890
}
```

### Widget/Extension (API Key)

Widget and extension routes use API key authentication.

```http
X-API-Key: tk_1234567890abcdef...
```

Or as query parameter:
```
/api/chat?api_key=tk_1234567890abcdef...
```

---

## 📚 API Endpoints

### Authentication

#### Register Tenant

Create a new tenant account.

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "company_name": "Acme Corporation"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "tenant": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "email": "john@example.com",
      "company_name": "Acme Corporation",
      "api_key": "tk_1234567890abcdef...",
      "created_at": "2024-10-25T12:00:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `400` - Invalid input (missing fields, invalid email)
- `409` - Email already exists

---

#### Login

Authenticate tenant and receive JWT token.

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "tenant": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "email": "john@example.com",
      "company_name": "Acme Corporation"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `401` - Invalid credentials
- `404` - User not found

---

#### Logout

Invalidate current session (client-side token removal).

```http
POST /api/auth/logout
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

#### Get Current User

Get authenticated tenant information.

```http
GET /api/auth/me
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "tenant": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "email": "john@example.com",
      "company_name": "Acme Corporation",
      "chatbot_name": "Acme Assistant",
      "widget_settings": {
        "primaryColor": "#0066cc",
        "position": "bottom-right"
      }
    }
  }
}
```

**Errors:**
- `401` - Unauthorized (invalid/expired token)

---

### Tenant Management

#### Get Tenant Profile

Retrieve full tenant profile information.

```http
GET /api/tenant/profile
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "company_name": "Acme Corporation",
    "chatbot_name": "Acme Assistant",
    "address": "123 Main St, City, State 12345",
    "phone": "+1 234 567 8900",
    "website": "https://acme.com",
    "description": "We provide innovative solutions...",
    "api_key": "tk_1234567890abcdef...",
    "widget_settings": {},
    "created_at": "2024-10-25T12:00:00Z",
    "updated_at": "2024-10-25T12:00:00Z"
  }
}
```

---

#### Update Tenant Profile

Update tenant information.

```http
PUT /api/tenant/profile
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "company_name": "Acme Corporation",
  "chatbot_name": "Acme Helper",
  "address": "123 Main St, City, State 12345",
  "phone": "+1 234 567 8900",
  "website": "https://acme.com",
  "description": "Leading provider of..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "tenant": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "company_name": "Acme Corporation",
      "chatbot_name": "Acme Helper",
      "updated_at": "2024-10-25T13:00:00Z"
    }
  },
  "message": "Profile updated successfully"
}
```

---

#### Regenerate API Key

Generate new API key (invalidates old one).

```http
POST /api/tenant/regenerate-key
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "api_key": "tk_newkey9876543210fedcba..."
  },
  "message": "API key regenerated. Update your widget/extension."
}
```

⚠️ **Warning**: This will break existing widget/extension integrations until updated.

---

### Documents

#### Upload Document

Upload and process a document for embedding.

```http
POST /api/documents/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
file: <binary>
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "document": {
      "id": "660e8400-e29b-41d4-a716-446655440000",
      "filename": "product_catalog.pdf",
      "file_type": "pdf",
      "file_size": 2457600,
      "status": "processing",
      "created_at": "2024-10-25T14:00:00Z"
    }
  },
  "message": "Document uploaded. Processing embeddings..."
}
```

**Errors:**
- `400` - Invalid file type or size exceeded
- `413` - File too large (max 10MB)
- `401` - Unauthorized

**Supported File Types:**
- PDF (`.pdf`)
- Word Document (`.docx`)
- Text File (`.txt`)
- Markdown (`.md`)

---

#### List Documents

Get all documents for authenticated tenant.

```http
GET /api/documents/list?page=1&limit=20&status=completed
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `status` (optional): Filter by status (`processing`, `completed`, `failed`)
- `search` (optional): Search by filename

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "documents": [
      {
        "id": "660e8400-e29b-41d4-a716-446655440000",
        "filename": "product_catalog.pdf",
        "file_type": "pdf",
        "file_size": 2457600,
        "status": "completed",
        "chunk_count": 15,
        "created_at": "2024-10-25T14:00:00Z",
        "updated_at": "2024-10-25T14:05:00Z"
      },
      {
        "id": "770e8400-e29b-41d4-a716-446655440000",
        "filename": "faq.txt",
        "file_type": "txt",
        "file_size": 45000,
        "status": "completed",
        "chunk_count": 8,
        "created_at": "2024-10-24T10:00:00Z",
        "updated_at": "2024-10-24T10:02:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 12,
      "pages": 1
    },
    "stats": {
      "total_documents": 12,
      "total_size": 15340000,
      "total_chunks": 150
    }
  }
}
```

---

#### Get Document Details

Get detailed information about a specific document.

```http
GET /api/documents/:id
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "document": {
      "id": "660e8400-e29b-41d4-a716-446655440000",
      "filename": "product_catalog.pdf",
      "file_type": "pdf",
      "file_size": 2457600,
      "status": "completed",
      "chunk_count": 15,
      "content": "Full extracted text...",
      "created_at": "2024-10-25T14:00:00Z",
      "updated_at": "2024-10-25T14:05:00Z"
    },
    "chunks": [
      {
        "id": "880e8400-e29b-41d4-a716-446655440000",
        "content": "Our flagship product is the X2000...",
        "metadata": {
          "page": 3,
          "section": "Products"
        }
      }
    ]
  }
}
```

**Errors:**
- `404` - Document not found
- `403` - Access denied (not your document)

---

#### Delete Document

Delete a document and all its embeddings.

```http
DELETE /api/documents/:id
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Document and embeddings deleted successfully"
}
```

**Errors:**
- `404` - Document not found
- `403` - Access denied

---

#### Reprocess Failed Document

Retry processing a failed document.

```http
POST /api/documents/:id/reprocess
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Document reprocessing started"
}
```

---

### Chat

#### Test Chat (Dashboard)

Send a message and get AI response with sources. Used in dashboard testing interface.

```http
POST /api/chat/test
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "message": "What are your business hours?",
  "conversation_id": "990e8400-e29b-41d4-a716-446655440000",
  "debug": true
}
```

**Fields:**
- `message` (required): User question
- `conversation_id` (optional): Continue existing conversation
- `debug` (optional): Include debug information

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": {
      "id": "aa0e8400-e29b-41d4-a716-446655440000",
      "role": "assistant",
      "content": "Based on your company information, we're open Monday-Friday from 9am to 5pm EST. We're closed on weekends and major holidays.",
      "sources": [
        {
          "document_id": "660e8400-e29b-41d4-a716-446655440000",
          "filename": "company_info.txt",
          "chunk": "Business hours: Mon-Fri 9am-5pm EST",
          "similarity_score": 0.89,
          "metadata": {
            "page": 1
          }
        }
      ],
      "created_at": "2024-10-25T15:00:00Z"
    },
    "conversation_id": "990e8400-e29b-41d4-a716-446655440000",
    "debug": {
      "retrieved_chunks": 3,
      "embedding_time_ms": 150,
      "search_time_ms": 45,
      "llm_time_ms": 1200,
      "total_time_ms": 1395,
      "tokens_used": {
        "prompt": 450,
        "completion": 120,
        "total": 570
      }
    }
  }
}
```

**Errors:**
- `400` - Empty message
- `404` - No documents found (empty knowledge base)
- `500` - OpenAI API error

---

#### Chat (Widget/Extension)

Public endpoint for widget and extension. Requires API key.

```http
POST /api/chat
X-API-Key: tk_1234567890abcdef...
```

**Request Body:**
```json
{
  "message": "How can I contact support?",
  "session_id": "session_abc123",
  "user_identifier": "user@email.com"
}
```

**Fields:**
- `message` (required): User question
- `session_id` (optional): Track conversation
- `user_identifier` (optional): Anonymous user tracking

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": {
      "content": "You can contact our support team at support@acme.com or call us at +1 234 567 8900. We typically respond within 24 hours.",
      "sources": [
        {
          "filename": "contact_info.txt",
          "chunk": "Support email: support@acme.com..."
        }
      ]
    },
    "conversation_id": "bb0e8400-e29b-41d4-a716-446655440000"
  }
}
```

**Rate Limiting:**
- 100 requests per hour per API key
- Returns `429 Too Many Requests` if exceeded

---

#### Get Chat History

Retrieve conversation history.

```http
GET /api/chat/history?conversation_id=990e8400...
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "990e8400-e29b-41d4-a716-446655440000",
      "created_at": "2024-10-25T15:00:00Z",
      "message_count": 6
    },
    "messages": [
      {
        "id": "msg1",
        "role": "user",
        "content": "What are your business hours?",
        "created_at": "2024-10-25T15:00:00Z"
      },
      {
        "id": "msg2",
        "role": "assistant",
        "content": "We're open Monday-Friday...",
        "sources": [...],
        "created_at": "2024-10-25T15:00:02Z"
      }
    ]
  }
}
```

---

### Widget Configuration (Weekend 2)

#### Get Widget Config

Get widget configuration for API key.

```http
GET /api/widget/config
X-API-Key: tk_1234567890abcdef...
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "widget": {
      "chatbot_name": "Acme Assistant",
      "company_name": "Acme Corporation",
      "settings": {
        "primaryColor": "#0066cc",
        "position": "bottom-right",
        "welcomeMessage": "Hi! How can I help you today?",
        "avatar": "https://...",
        "showBranding": true
      }
    }
  }
}
```

---

#### Update Widget Settings

Update widget customization.

```http
PUT /api/widget/settings
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "primaryColor": "#ff6600",
  "position": "bottom-left",
  "welcomeMessage": "Hello! Ask me anything.",
  "showBranding": false
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "settings": {
      "primaryColor": "#ff6600",
      "position": "bottom-left",
      "welcomeMessage": "Hello! Ask me anything.",
      "showBranding": false
    }
  },
  "message": "Widget settings updated"
}
```

---

### Analytics (Weekend 3)

#### Get Dashboard Overview

Get analytics overview for tenant.

```http
GET /api/analytics/overview?period=30d
Authorization: Bearer <token>
```

**Query Parameters:**
- `period`: `7d`, `30d`, `90d`, `1y`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "overview": {
      "total_conversations": 342,
      "total_messages": 1458,
      "avg_messages_per_conversation": 4.3,
      "total_documents": 12,
      "total_embeddings": 150
    },
    "trends": {
      "conversations_by_day": [
        { "date": "2024-10-18", "count": 15 },
        { "date": "2024-10-19", "count": 18 }
      ]
    },
    "sources": {
      "dashboard": 45,
      "widget": 280,
      "extension": 17
    }
  }
}
```

---

#### Get Popular Questions

Get most frequently asked questions.

```http
GET /api/analytics/popular-questions?limit=10
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "questions": [
      {
        "question": "What are your business hours?",
        "times_asked": 45,
        "avg_response_time_ms": 1200
      },
      {
        "question": "How can I contact support?",
        "times_asked": 38,
        "avg_response_time_ms": 980
      }
    ]
  }
}
```

---

## 🔄 Webhooks (Future)

Register webhooks to receive real-time events.

### Events

- `conversation.created` - New conversation started
- `message.sent` - User sent message
- `message.received` - AI response generated
- `document.uploaded` - New document uploaded
- `document.processed` - Document embeddings complete

### Webhook Payload Example

```json
{
  "event": "conversation.created",
  "timestamp": "2024-10-25T15:00:00Z",
  "data": {
    "conversation_id": "990e8400-e29b-41d4-a716-446655440000",
    "source": "widget",
    "user_identifier": "user@email.com"
  }
}
```

---

## 📊 Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/api/auth/login` | 5 requests | per 15 min |
| `/api/auth/register` | 3 requests | per hour |
| `/api/chat` (widget) | 100 requests | per hour |
| `/api/chat/test` | Unlimited | - |
| `/api/documents/upload` | 20 uploads | per hour |
| All other endpoints | 1000 requests | per hour |

**Rate Limit Headers:**
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 85
X-RateLimit-Reset: 1635177600
```

---

## 🚨 Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format",
    "details": {
      "field": "email",
      "value": "invalid-email"
    }
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `UNAUTHORIZED` | 401 | Missing or invalid credentials |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `SERVICE_UNAVAILABLE` | 503 | OpenAI API down |

---

## 📝 Example Usage

### JavaScript (Fetch)

```javascript
// Register
const response = await fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'securePassword123',
    company_name: 'Acme Corp'
  })
});

const data = await response.json();
console.log(data.data.token);
```

### cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"securePassword123"}'

# Upload document
curl -X POST http://localhost:3000/api/documents/upload \
  -H "Authorization: Bearer eyJhbG..." \
  -F "file=@document.pdf"

# Chat
curl -X POST http://localhost:3000/api/chat/test \
  -H "Authorization: Bearer eyJhbG..." \
  -H "Content-Type: application/json" \
  -d '{"message":"What are your hours?","debug":true}'
```

### Python

```python
import requests

# Login
response = requests.post(
    'http://localhost:3000/api/auth/login',
    json={
        'email': 'john@example.com',
        'password': 'securePassword123'
    }
)
token = response.json()['data']['token']

# Chat
response = requests.post(
    'http://localhost:3000/api/chat/test',
    headers={'Authorization': f'Bearer {token}'},
    json={'message': 'What are your hours?'}
)
print(response.json()['data']['message']['content'])
```

---

## 🔗 Useful Links

- [OpenAPI Spec](./openapi.yaml) (Future)
- [Postman Collection](./postman_collection.json) (Future)
- [SDKs](./SDK.md) (Future)

---

**API Version**: 1.0.0  
**Last Updated**: Oct 25, 2024
