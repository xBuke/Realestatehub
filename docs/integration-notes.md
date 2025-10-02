# HomeLeadHub - n8n Integration Notes

This document outlines the n8n workflow integration points for HomeLeadHub, including example payloads and workflow triggers.

## Overview

HomeLeadHub is designed to integrate with n8n workflows for real-time data synchronization and automation. The application includes `// n8n:` anchors in the code to identify integration points.

## Integration Points

### 1. New Lead Creation

**Trigger**: When a new lead is added to the system
**Location**: `src/components/LeadsTable.tsx` - EmptyState action
**Workflow**: `newLead`

```json
{
  "leadId": "lead_123456",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890",
  "city": "Zagreb",
  "propertyType": "apartment",
  "budget": {
    "min": 150000,
    "max": 300000
  },
  "status": "new",
  "source": "website",
  "priority": "medium",
  "notes": "Interested in 2-bedroom apartment in city center",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z",
  "assignedTo": "agent_001"
}
```

### 2. New Message Received

**Trigger**: When a new message is received for a lead
**Location**: `src/components/LeadDetailsDrawer.tsx` - Messages tab
**Workflow**: `newMessage`

```json
{
  "messageId": "msg_789012",
  "leadId": "lead_123456",
  "channel": {
    "type": "whatsapp",
    "platform": "WhatsApp Business",
    "identifier": "+1234567890"
  },
  "content": "Hi, I'm interested in the apartment you showed me yesterday. Is it still available?",
  "direction": "inbound",
  "timestamp": "2024-01-15T14:22:00Z",
  "read": false,
  "metadata": {
    "platform": "WhatsApp Business",
    "messageId": "wamid.xxx",
    "attachments": []
  }
}
```

### 3. Send Message

**Trigger**: When sending a message to a lead
**Location**: `src/components/LeadDetailsDrawer.tsx` - Messages tab EmptyState
**Workflow**: `sendMessage`

```json
{
  "leadId": "lead_123456",
  "channel": {
    "type": "whatsapp",
    "platform": "WhatsApp Business",
    "identifier": "+1234567890"
  },
  "content": "Thank you for your interest! Yes, the apartment is still available. Would you like to schedule a viewing?",
  "direction": "outbound",
  "metadata": {
    "platform": "WhatsApp Business",
    "attachments": []
  }
}
```

### 4. Create Booking

**Trigger**: When scheduling a property viewing
**Location**: `src/components/LeadDetailsDrawer.tsx` - Bookings tab EmptyState
**Workflow**: `createBooking`

```json
{
  "leadId": "lead_123456",
  "propertyId": "prop_456789",
  "propertyAddress": "Ilica 123, 10000 Zagreb",
  "scheduledAt": "2024-01-20T15:00:00Z",
  "duration": 60,
  "status": "scheduled",
  "notes": "First viewing - interested in 2-bedroom apartment",
  "assignedTo": "agent_001",
  "reminderSent": false
}
```

### 5. Update Lead Status

**Trigger**: When lead status is changed (Admin only)
**Location**: `src/components/LeadDetailsDrawer.tsx` - Status dropdown
**Workflow**: `updateLeadStatus`

```json
{
  "leadId": "lead_123456",
  "oldStatus": "contacted",
  "newStatus": "qualified",
  "updatedBy": "admin_001",
  "timestamp": "2024-01-15T16:45:00Z",
  "reason": "Lead expressed strong interest and has budget confirmed"
}
```

### 6. Update Lead Notes

**Trigger**: When lead notes are updated
**Location**: `src/components/LeadDetailsDrawer.tsx` - Notes editor
**Workflow**: `updateLeadNotes`

```json
{
  "leadId": "lead_123456",
  "oldNotes": "Initial contact made",
  "newNotes": "Initial contact made. Lead prefers modern apartments with good transport connections. Budget confirmed at €250,000. Interested in viewing next week.",
  "updatedBy": "agent_001",
  "timestamp": "2024-01-15T17:30:00Z"
}
```

### 7. Get Lead Messages

**Trigger**: When opening lead details drawer
**Location**: `src/components/LeadDetailsDrawer.tsx` - fetchLeadData
**Workflow**: `getLeadMessages`

```json
{
  "leadId": "lead_123456",
  "limit": 50,
  "offset": 0,
  "sortBy": "timestamp",
  "sortOrder": "desc"
}
```

### 8. Get Lead Bookings

**Trigger**: When opening lead details drawer
**Location**: `src/components/LeadDetailsDrawer.tsx` - fetchLeadData
**Workflow**: `getLeadBookings`

```json
{
  "leadId": "lead_123456",
  "status": "all", // or "scheduled", "confirmed", "completed", "cancelled"
  "limit": 20,
  "offset": 0
}
```

## n8n Workflow Examples

### Basic Lead Processing Workflow

```json
{
  "nodes": [
    {
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "path": "new-lead",
        "httpMethod": "POST"
      }
    },
    {
      "name": "Process Lead",
      "type": "n8n-nodes-base.function",
      "parameters": {
        "functionCode": "// Validate and process lead data\nconst lead = $input.first().json;\n\n// Add validation logic\nif (!lead.email || !lead.name) {\n  throw new Error('Missing required fields');\n}\n\n// Generate lead ID\nlead.leadId = `lead_${Date.now()}`;\nlead.createdAt = new Date().toISOString();\nlead.updatedAt = new Date().toISOString();\n\nreturn { json: lead };"
      }
    },
    {
      "name": "Save to Database",
      "type": "n8n-nodes-base.postgres",
      "parameters": {
        "operation": "insert",
        "table": "leads",
        "columns": "name, email, phone, city, property_type, budget_min, budget_max, status, source, priority, notes, created_at, updated_at"
      }
    },
    {
      "name": "Send Notification",
      "type": "n8n-nodes-base.slack",
      "parameters": {
        "channel": "#leads",
        "text": "New lead: {{ $json.name }} - {{ $json.email }}"
      }
    }
  ]
}
```

### Message Processing Workflow

```json
{
  "nodes": [
    {
      "name": "WhatsApp Webhook",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "path": "whatsapp-message",
        "httpMethod": "POST"
      }
    },
    {
      "name": "Extract Lead Info",
      "type": "n8n-nodes-base.function",
      "parameters": {
        "functionCode": "// Extract lead information from WhatsApp message\nconst message = $input.first().json;\nconst phoneNumber = message.from;\n\n// Find lead by phone number\n// This would typically query your database\nconst lead = {\n  leadId: 'lead_123456', // Retrieved from database\n  phone: phoneNumber,\n  message: message.text.body\n};\n\nreturn { json: lead };"
      }
    },
    {
      "name": "Save Message",
      "type": "n8n-nodes-base.postgres",
      "parameters": {
        "operation": "insert",
        "table": "messages",
        "columns": "lead_id, channel_type, platform, identifier, content, direction, timestamp, read, metadata"
      }
    },
    {
      "name": "Update Lead Activity",
      "type": "n8n-nodes-base.postgres",
      "parameters": {
        "operation": "update",
        "table": "leads",
        "updateKey": "id",
        "columns": "updated_at, last_activity"
      }
    }
  ]
}
```

## API Endpoints

The application expects the following API endpoints to be available:

- `GET /api/leads` - Fetch all leads
- `GET /api/messages?leadId={id}` - Fetch messages for a lead
- `GET /api/bookings?leadId={id}` - Fetch bookings for a lead
- `PATCH /api/leads/{id}` - Update lead information
- `POST /api/messages` - Send new message
- `POST /api/bookings` - Create new booking

## Environment Variables

Configure these environment variables for n8n integration:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/homeleadhub

# WhatsApp Business API
WHATSAPP_TOKEN=your_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id

# Slack Notifications
SLACK_WEBHOOK_URL=your_slack_webhook_url

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## Error Handling

All n8n workflows should include proper error handling:

1. **Validation**: Validate all incoming data
2. **Logging**: Log all operations for debugging
3. **Fallbacks**: Provide fallback actions for failed operations
4. **Notifications**: Alert administrators of critical errors

## Security Considerations

1. **Authentication**: Implement proper API authentication
2. **Rate Limiting**: Add rate limiting to prevent abuse
3. **Data Validation**: Validate all inputs to prevent injection attacks
4. **Encryption**: Encrypt sensitive data in transit and at rest
5. **Access Control**: Implement role-based access control

## Testing

Use these test payloads to verify your n8n workflows:

### Test New Lead
```bash
curl -X POST http://localhost:3000/api/webhooks/new-lead \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Lead",
    "email": "test@example.com",
    "phone": "+1234567890",
    "city": "Zagreb",
    "propertyType": "apartment",
    "budget": {"min": 150000, "max": 300000},
    "source": "website"
  }'
```

### Test New Message
```bash
curl -X POST http://localhost:3000/api/webhooks/whatsapp-message \
  -H "Content-Type: application/json" \
  -d '{
    "from": "+1234567890",
    "text": {"body": "Hello, I am interested in your properties"},
    "timestamp": "1642248000"
  }'
```

## Monitoring and Analytics

Track these metrics in your n8n workflows:

- Lead conversion rates
- Response times
- Message delivery rates
- Booking completion rates
- Error rates and types

Use n8n's built-in monitoring or integrate with external tools like Grafana or DataDog for comprehensive analytics.
