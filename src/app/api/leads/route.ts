import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Lead } from '@/types';
import { inMemoryStore } from '@/lib/inMemoryStore';

const DATA_DIR = path.join(process.cwd(), 'src/data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

// Helper function to read leads from file or fallback to in-memory
async function readLeads(): Promise<Lead[]> {
  try {
    const fileContent = await fs.readFile(LEADS_FILE, 'utf8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.warn('Failed to read leads from file, using in-memory store:', error);
    return inMemoryStore.getLeads();
  }
}

// Helper function to write leads to file or fallback to in-memory
async function writeLeads(leads: Lead[]): Promise<void> {
  try {
    await fs.writeFile(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
  } catch (error) {
    console.warn('Failed to write leads to file, using in-memory store:', error);
    // Clear in-memory store and add all leads
    inMemoryStore.clear();
    leads.forEach(lead => inMemoryStore.addLead(lead));
  }
}

// Generate unique ID for new leads
function generateLeadId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 5);
  return `lead_${timestamp}_${random}`;
}

// GET /api/leads - Return all leads
export async function GET(): Promise<NextResponse> {
  try {
    const leads = await readLeads();
    return NextResponse.json(leads);
  } catch (error) {
    console.error('Error reading leads:', error);
    return NextResponse.json(
      { error: 'Failed to read leads' },
      { status: 500 }
    );
  }
}

// POST /api/leads - Add new lead
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['name', 'email', 'phone', 'city', 'propertyType', 'budget'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Validate propertyType
    const validPropertyTypes = ['apartment', 'house', 'commercial', 'land'];
    if (!validPropertyTypes.includes(body.propertyType)) {
      return NextResponse.json(
        { error: 'Invalid propertyType' },
        { status: 400 }
      );
    }

    // Validate budget structure
    if (!body.budget.min || !body.budget.max || body.budget.min >= body.budget.max) {
      return NextResponse.json(
        { error: 'Invalid budget: min must be less than max' },
        { status: 400 }
      );
    }

    // Create new lead
    const now = new Date().toISOString();
    const newLead: Lead = {
      id: generateLeadId(),
      name: body.name,
      email: body.email,
      phone: body.phone,
      city: body.city,
      propertyType: body.propertyType,
      budget: {
        min: Number(body.budget.min),
        max: Number(body.budget.max)
      },
      status: 'new',
      source: body.source || 'website',
      notes: body.notes || '',
      createdAt: now,
      updatedAt: now,
      assignedTo: body.assignedTo || undefined,
      priority: body.priority || 'medium'
    };

    // Read existing leads and add new one
    const leads = await readLeads();
    leads.push(newLead);

    // Write back to file or in-memory store
    await writeLeads(leads);

    // TODO: Forward to n8n for CRM sync
    // This would typically be done asynchronously
    console.log('New lead created:', newLead.id, '- Forward to n8n CRM sync');

    return NextResponse.json(newLead, { status: 201 });
  } catch (error) {
    console.error('Error creating lead:', error);
    return NextResponse.json(
      { error: 'Failed to create lead' },
      { status: 500 }
    );
  }
}
