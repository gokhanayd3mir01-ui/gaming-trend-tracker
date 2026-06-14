import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function calculateTrendScore(views: number, publishedAt: string): number {
  const now = new Date();
  const published = new Date(publishedAt);
  const ageHours = (now.getTime() - published.getTime()) / (1000 * 60 * 60);
  const safeAge = Math.max(ageHours, 1);
  return Math.round((views / safeAge) * 10);
}

export async function GET() {
  // Tüm videoları çek
  const { data: videos, error } = await supabase
    .from('videos')
    .select('*');
  
  if (error) {
    return NextResponse.json({ error: error.message });
  }
  
  let updated = 0;
  
  for (const video of videos || []) {
    const trendScore = calculateTrendScore(video.views, video.published_at);
    
    const { error: updateError } = await supabase
      .from('videos')
      .update({ trend_score: trendScore })
      .eq('id', video.id);
    
    if (!updateError) {
      updated++;
    }
  }
  
  return NextResponse.json({ 
    message: 'Tüm trend skorları güncellendi!',
    total: videos?.length,
    updated: updated
  });
}