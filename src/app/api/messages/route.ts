import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Message } from '@/types';
import { inMemoryStore } from '@/lib/inMemoryStore';

const DATA_DIR = path.join(process.cwd(), 'src/data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

// Helper function to read messages from file or fallback to in-memory
async function readMessages(): Promise<Message[]> {
  try {
    const fileContent = await fs.readFile(MESSAGES_FILE, 'utf8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.warn('Failed to read messages from file, using in-memory store:', error);
    return inMemoryStore.getMessages();
  }
}

// Helper function to write messages to file or fallback to in-memory
async function writeMessages(messages: Message[]): Promise<void> {
  try {
    await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
  } catch (error) {
    console.warn('Failed to write messages to file, using in-memory store:', error);
    // Clear in-memory store and add all messages
    inMemoryStore.clear();
    messages.forEach(message => inMemoryStore.addMessage(message));
  }
}

// Generate unique ID for new messages
function generateMessageId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 5);
  return `msg_${timestamp}_${random}`;
}

// GET /api/messages - Return all messages
export async function GET(): Promise<NextResponse> {
  try {
    const messages = await readMessages();
    return NextResponse.json(messages);
  } catch (error) {
    console.error('Error reading messages:', error);
    return NextResponse.json(
      { error: 'Failed to read messages' },
      { status: 500 }
    );
  }
}

// POST /api/messages - Add new message
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['channel', 'content', 'direction'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Validate channel structure
    if (!body.channel.type || !body.channel.platform || !body.channel.identifier) {
      return NextResponse.json(
        { error: 'Invalid channel: must have type, platform, and identifier' },
        { status: 400 }
      );
    }

    // Validate direction
    const validDirections = ['inbound', 'outbound'];
    if (!validDirections.includes(body.direction)) {
      return NextResponse.json(
        { error: 'Invalid direction: must be "inbound" or "outbound"' },
        { status: 400 }
      );
    }

    // Validate channel type
    const validChannelTypes = ['whatsapp', 'facebook', 'instagram', 'sms', 'webchat', 'email', 'phone'];
    if (!validChannelTypes.includes(body.channel.type)) {
      return NextResponse.json(
        { error: 'Invalid channel type' },
        { status: 400 }
      );
    }

    // Create new message
    const now = new Date().toISOString();
    const newMessage: Message = {
      id: generateMessageId(),
      leadId: body.leadId || undefined,
      channel: {
        type: body.channel.type,
        platform: body.channel.platform,
        identifier: body.channel.identifier
      },
      content: body.content,
      direction: body.direction,
      timestamp: body.timestamp || now,
      read: body.read || false,
      metadata: body.metadata || {}
    };

    // Read existing messages and add new one
    const messages = await readMessages();
    messages.push(newMessage);

    // Write back to file or in-memory store
    await writeMessages(messages);

    // TODO: Forward to n8n for inbound aggregator → normalized messages
    // This would typically be done asynchronously
    console.log('New message created:', newMessage.id, '- Forward to n8n inbound aggregator');

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json(
      { error: 'Failed to create message' },
      { status: 500 }
    );
  }
}
