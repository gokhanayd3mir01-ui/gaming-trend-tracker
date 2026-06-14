import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function detectGame(title: string, query: string): string {
  const lowerTitle = title.toLowerCase();
  
  if (lowerTitle.includes('zomboid')) return 'Project Zomboid';
  if (lowerTitle.includes('rimworld')) return 'RimWorld';
  if (lowerTitle.includes('kenshi')) return 'Kenshi';
  
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes('zomboid')) return 'Project Zomboid';
  if (lowerQuery.includes('rimworld')) return 'RimWorld';
  if (lowerQuery.includes('kenshi')) return 'Kenshi';
  
  return 'Diğer';
}

export async function GET() {
  const { data: videos, error } = await supabase
    .from('videos')
    .select('*');
  
  if (error) {
    return NextResponse.json({ error: error.message });
  }
  
  let updated = 0;
  
  for (const video of videos || []) {
    const gameName = detectGame(video.title, video.query);
    
    const { error: updateError } = await supabase
      .from('videos')
      .update({ game_name: gameName })
      .eq('id', video.id);
    
    if (!updateError) {
      updated++;
    }
  }
  
  return NextResponse.json({ 
    message: 'Oyun kategorileri güncellendi!',
    total: videos?.length,
    updated: updated
  });
}