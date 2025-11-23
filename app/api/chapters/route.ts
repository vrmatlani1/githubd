import { NextResponse } from 'next/server';
import { dpdpData } from '@/lib/dpdpData';

export async function GET() {
  try {
    return NextResponse.json(dpdpData.chapters);
  } catch (error) {
    console.error('Error fetching chapters:', error);
    return NextResponse.json({ error: 'Failed to fetch chapters' }, { status: 500 });
  }
}
