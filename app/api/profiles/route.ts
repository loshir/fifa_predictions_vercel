import { supabaseServer } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Identifiant utilisateur manquant' }, { status: 400 });
    }

    const { data, error } = await supabaseServer
      .from('profiles')
      .select('id, username')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: 'Impossible de charger le profil', details: error },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json({ error: 'Profil introuvable' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { userId, username } = await request.json();

    if (!userId || !username) {
      return NextResponse.json(
        { error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    const { error } = await supabaseServer.from('profiles').insert({
      id: userId,
      username,
    });

    if (error) {
      const message =
        error.code === '23505'
          ? 'Ce pseudo est déjà pris'
          : 'Échec de la création du profil';
      return NextResponse.json({ error: message, details: error }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
