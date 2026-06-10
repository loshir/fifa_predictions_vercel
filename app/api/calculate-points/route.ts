import { calculateMatchPoints } from '@/lib/calculate-match-points';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const pointsCalculated = await calculateMatchPoints();

    return NextResponse.json({
      success: true,
      message: `Calculated points for ${pointsCalculated} predictions`,
    });
  } catch (error) {
    console.error('Calculation error:', error);
    return NextResponse.json(
      {
        error: 'Failed to calculate points',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
