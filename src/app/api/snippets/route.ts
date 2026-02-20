import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const DB_FILE_PATH = path.join(process.cwd(), 'src', 'lib', 'db.json');

async function readSnippetsFromFile(): Promise<any[]> {
  try {
    const dbContent = await fs.readFile(DB_FILE_PATH, 'utf-8');
    return JSON.parse(dbContent);
  } catch (error) {
    console.error('Error reading snippets:', error);
    throw error;
  }
}

async function writeSnippetsToFile(snippets: any[]): Promise<void> {
  try {
    const jsonContent = JSON.stringify(snippets, null, 2);
    await fs.writeFile(DB_FILE_PATH, jsonContent, 'utf-8');
  } catch (error) {
    console.error('Error writing snippets:', error);
    throw error;
  }
}

export async function GET() {
  try {
    const snippets = await readSnippetsFromFile();
    return NextResponse.json({ snippets });
  } catch (error) {
    console.error('Error reading snippets:', error);
    return NextResponse.json({ error: 'Failed to read snippets' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const newSnippet = await request.json();
    
    // Read current snippets
    const currentSnippets = await readSnippetsFromFile();
    
    // Add new snippet with metadata
    const snippetWithMetadata = {
      ...newSnippet,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usage: {
        timesUsed: 0,
        successRate: 100,
        lastUsed: new Date().toISOString()
      }
    };
    
    const updatedSnippets = [...currentSnippets, snippetWithMetadata];
    
    // Write back to file
    await writeSnippetsToFile(updatedSnippets);
    
    return NextResponse.json({ 
      message: 'Snippet added successfully', 
      snippet: snippetWithMetadata 
    });
  } catch (error) {
    console.error('Error adding snippet:', error);
    return NextResponse.json({ error: 'Failed to add snippet' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, ...updateData } = await request.json();
    
    // Read current snippets
    const currentSnippets = await readSnippetsFromFile();
    
    // Update the snippet
    const updatedSnippets = currentSnippets.map((snippet: any) => 
      snippet.id === id 
        ? { ...snippet, ...updateData, updatedAt: new Date().toISOString() }
        : snippet
    );
    
    // Write back to file
    await writeSnippetsToFile(updatedSnippets);
    
    return NextResponse.json({ 
      message: 'Snippet updated successfully' 
    });
  } catch (error) {
    console.error('Error updating snippet:', error);
    return NextResponse.json({ error: 'Failed to update snippet' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Snippet ID is required' }, { status: 400 });
    }
    
    // Read current snippets
    const currentSnippets = await readSnippetsFromFile();
    
    // Remove the snippet
    const updatedSnippets = currentSnippets.filter((snippet: any) => snippet.id !== id);
    
    // Write back to file
    await writeSnippetsToFile(updatedSnippets);
    
    return NextResponse.json({ 
      message: 'Snippet deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting snippet:', error);
    return NextResponse.json({ error: 'Failed to delete snippet' }, { status: 500 });
  }
}
