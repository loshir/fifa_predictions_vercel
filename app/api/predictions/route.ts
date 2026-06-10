import { supabaseServer } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { userId, matchId, predHome, predAway } = await request.json();

    if (!userId || !matchId || predHome === undefined || predAway === undefined) {
      return NextResponse.json(
        { error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    const { data: existing } = await supabaseServer
      .from('predictions')
      .select('id')
      .eq('user_id', userId)
      .eq('match_id', matchId)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: 'Pronostic déjà enregistré pour ce match' },
        { status: 409 }
      );
    }

    const { error } = await supabaseServer.from('predictions').insert({
      user_id: userId,
      match_id: matchId,
      pred_home: predHome,
      pred_away: predAway,
    });

    if (error) {
      console.error('Prediction error:', error);
      return NextResponse.json(
        { error: 'Échec de l\'enregistrement du pronostic', details: error },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Identifiant utilisateur manquant' },
        { status: 400 }
      );
    }

    const { data: predictions, error } = await supabaseServer
      .from('predictions')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      return NextResponse.json(
        { error: 'Impossible de charger les pronostics', details: error },
        { status: 500 }
      );
    }

    return NextResponse.json(predictions || []);
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
