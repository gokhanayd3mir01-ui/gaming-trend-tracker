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

export async function GET() {
  const results = [];
  
  for (const query of QUERIES) {
    try {
      // 1. YouTube'dan ara
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&order=viewCount&maxResults=10&key=${YOUTUBE_API_KEY}`;
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();
      
      if (!searchData.items || searchData.items.length === 0) continue;
      
      // 2. Video ID'lerini al
      const videoIds = searchData.items
        .filter((item: any) => item.id && item.id.videoId)
        .map((item: any) => item.id.videoId)
        .join(',');
      
      if (!videoIds) continue;
      
      // 3. Detayları çek
      const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${videoIds}&key=${YOUTUBE_API_KEY}`;
      const detailsRes = await fetch(detailsUrl);
      const detailsData = await detailsRes.json();
      
      if (!detailsData.items) continue;
      
      // 4. DB'ye kaydet - HATA YAKALAMA DÜZELTİLDİ
      for (const item of detailsData.items) {
        const video = {
          video_id: item.id,
          title: item.snippet.title,
          channel: item.snippet.channelTitle,
          views: parseInt(item.statistics?.viewCount || '0'),
          published_at: item.snippet.publishedAt,
          query: query
        };
        
        const { error } = await supabase
          .from('videos')
          .insert(video);
        
        if (error) {
          // Eğer "duplicate" hatasıysa, güncelle
          if (error.code === '23505') {
            await supabase
              .from('videos')
              .update({
                title: video.title,
                channel: video.channel,
                views: video.views,
                published_at: video.published_at,
                query: video.query
              })
              .eq('video_id', video.video_id);
            results.push(video.title);
          }
        } else {
          results.push(video.title);
        }
      }
    } catch (err) {
      console.error('HATA:', err);
    }
  }
  
  return NextResponse.json({ 
    message: 'Videolar çekildi!', 
    count: results.length,
    videos: results
  });
}