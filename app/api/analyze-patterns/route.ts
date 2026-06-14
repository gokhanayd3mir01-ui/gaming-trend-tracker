import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function extractPatterns(title: string): string[] {
  const patterns: string[] = [];
  const lower = title.toLowerCase();
  
  const regexes = [
    /\d+\s*days?/i,
    /hardcore/i,
    /no\s*death/i,
    /survive/i,
    /challenge/i,
    /let'?s\s*play/i,
    /gameplay/i,
    /walkthrough/i,
    /tutorial/i,
    /beginner/i,
    /expert/i,
    /modded/i,
    /vanilla/i,
    /speedrun/i,
    /100%/i,
    /all\s*achievements/i,
    /only\s*\w+/i,
    /but\s*.+/i,
    /i\s*(survived|played|spent|created)/i,
    /how\s*to/i,
    /best\s*.+/i,
    /worst\s*.+/i,
    /ultimate/i,
    /epic/i,
    /funny/i,
    /satisfying/i,
  ];
  
  for (const regex of regexes) {
    const match = lower.match(regex);
    if (match) patterns.push(match[0]);
  }
  
  const numWord = lower.match(/\d+\s+\w{3,}/g);
  if (numWord) patterns.push(...numWord);
  
  return [...new Set(patterns)];
}

export async function GET() {
  const { data: videos, error } = await supabase.from('videos').select('*');
  if (error) return NextResponse.json({ error: error.message });
  
  console.log('=== ANALYZE START ===');
  console.log('Videos count:', videos?.length);
  
  const games: Record<string, any[]> = {};
  for (const v of videos || []) {
    const game = v.game_name || v.query || 'Diğer';
    if (!games[game]) games[game] = [];
    games[game].push(v);
  }
  
  console.log('Games found:', Object.keys(games));
  
  const results: Record<string, { pattern: string; count: number; videos: string[] }[]> = {};
  
  for (const [gameName, gameVideos] of Object.entries(games)) {
    console.log('Processing game:', gameName, 'Videos:', gameVideos.length);
    
    const patternCounts: Record<string, { count: number; videos: string[] }> = {};
    
    for (const video of gameVideos) {
      const patterns = extractPatterns(video.title);
      for (const p of patterns) {
        if (!patternCounts[p]) patternCounts[p] = { count: 0, videos: [] };
        patternCounts[p].count++;
        patternCounts[p].videos.push(video.title.slice(0, 50));
      }
    }
    
    results[gameName] = Object.entries(patternCounts)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 5)
      .map(([pattern, data]) => ({ pattern, count: data.count, videos: data.videos.slice(0, 3) }));
      
    console.log('Patterns found for', gameName, ':', results[gameName].length);
    
    for (const r of results[gameName]) {
      const { error: dbError } = await supabase
        .from('title_patterns')
        .insert({
          game_name: gameName,
          pattern: r.pattern,
          count: r.count
        });
      
      console.log('Insert result:', { gameName, pattern: r.pattern, error: dbError });
      
      if (dbError && dbError.code === '23505') {
        await supabase
          .from('title_patterns')
          .update({ count: r.count })
          .eq('game_name', gameName)
          .eq('pattern', r.pattern);
        console.log('Updated existing pattern');
      }
    }
  }
  
  return NextResponse.json({ message: 'Kalıplar analiz edildi!', results });
}