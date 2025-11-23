import { NextResponse } from 'next/server';

import { dpdpData } from '@/lib/dpdpData';

export async function GET() {
    try {
        const allSections = dpdpData.chapters.flatMap(chapter => chapter.sections);
        return NextResponse.json(allSections);
    } catch (error) {
        console.error('Error fetching sections:', error);
        return NextResponse.json({ error: 'Failed to fetch sections' }, { status: 500 });
    }
}
