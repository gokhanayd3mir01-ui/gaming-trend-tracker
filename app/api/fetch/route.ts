import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

const QUERIES = [
  'project zomboid gameplay',
  'kenshi challenge',
  'rimworld 100 days'
];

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

function calculateTrendScore(views: number, publishedAt: string): number {
  const now = new Date();
  const published = new Date(publishedAt);
  const ageHours = (now.getTime() - published.getTime()) / (1000 * 60 * 60);
  const safeAge = Math.max(ageHours, 1);
  return Math.round((views / safeAge) * 10);
}

export async function GET() {
  const results = [];
  
  for (const query of QUERIES) {
    try {
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&order=viewCount&maxResults=10&key=${YOUTUBE_API_KEY}`;
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();
      
      if (!searchData.items || searchData.items.length === 0) continue;
      
      const videoIds = searchData.items
        .filter((item: any) => item.id && item.id.videoId)
        .map((item: any) => item.id.videoId)
        .join(',');
      
      if (!videoIds) continue;
      
      const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${videoIds}&key=${YOUTUBE_API_KEY}`;
      const detailsRes = await fetch(detailsUrl);
      const detailsData = await detailsRes.json();
      
      if (!detailsData.items) continue;
      
      for (const item of detailsData.items) {
        const views = parseInt(item.statistics?.viewCount || '0');
        const trendScore = calculateTrendScore(views, item.snippet.publishedAt);
        const gameName = detectGame(item.snippet.title, query);
        
        const video = {
          video_id: item.id,
          title: item.snippet.title,
          channel: item.snippet.channelTitle,
          views: views,
          published_at: item.snippet.publishedAt,
          query: query,
          trend_score: trendScore,
          game_name: gameName
        };
        
        const { error } = await supabase
          .from('videos')
          .insert(video);
        
        if (error) {
          if (error.code === '23505') {
            await supabase
              .from('videos')
              .update({
                title: video.title,
                channel: video.channel,
                views: video.views,
                published_at: video.published_at,
                query: video.query,
                trend_score: video.trend_score,
                game_name: video.game_name
              })
              .eq('video_id', video.video_id);
            results.push({ title: video.title, game: gameName });
          }
        } else {
          results.push({ title: video.title, game: gameName });
        }
      }
    } catch (err) {
      console.error('HATA:', err);
    }
  }
  
  return NextResponse.json({ 
    message: 'Videolar çekildi ve oyun adları atandı!', 
    count: results.length,
    videos: results
  });
}