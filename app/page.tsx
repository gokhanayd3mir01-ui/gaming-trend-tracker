'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Home() {
  const [videos, setVideos] = useState<any[]>([]);
  const [patterns, setPatterns] = useState<any[]>([]);
  const [selectedGame, setSelectedGame] = useState<string>('Tümü');
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      // Videoları çek
      const { data: videoData } = await supabase
        .from('videos')
        .select('*')
        .order('trend_score', { ascending: false, nullsFirst: false });

      // Kalıpları çek
      const { data: patternData } = await supabase
        .from('title_patterns')
        .select('*')
        .order('count', { ascending: false });

      if (videoData) {
        const unique = videoData.filter((v, i, arr) => 
          arr.findIndex(t => t.video_id === v.video_id) === i
        );
        setVideos(unique);
      }
      
      if (patternData) setPatterns(patternData);
      setLoading(false);
    }
    fetchData();
  }, []);

  const games = ['Tümü', ...new Set(videos.map(v => v.game_name || v.query).filter(Boolean))];

  const filteredVideos = selectedGame === 'Tümü' 
    ? videos 
    : videos.filter(v => (v.game_name || v.query) === selectedGame);

  const gamePatterns = patterns.filter(p => 
    selectedGame === 'Tümü' ? true : p.game_name === selectedGame
  );

  if (loading) return <div className="text-white p-4">Yükleniyor...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* ÜST BAR */}
      <header className="bg-gray-800 border-b border-gray-700 p-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-green-400">🎮 Gaming Trend Tracker</h1>
        <div className="flex items-center gap-4">
          <label className="text-sm text-gray-400">Oyun:</label>
          <select 
            value={selectedGame}
            onChange={(e) => { setSelectedGame(e.target.value); setSelectedVideo(null); }}
            className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-green-500 outline-none"
          >
            {games.map(game => (
              <option key={game} value={game}>{game}</option>
            ))}
          </select>
          <span className="text-sm text-gray-500">{filteredVideos.length} video</span>
        </div>
      </header>

      <div className="flex">
        {/* ORTA: Video Kartları */}
        <main className="flex-1 p-6">
          <h2 className="text-lg font-bold mb-4 text-blue-400">
            {selectedGame === 'Tümü' ? '🔥 Trend Videolar' : `🎯 ${selectedGame}`}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVideos.map((video, index) => (
              <div 
                key={video.video_id} 
                onClick={() => setSelectedVideo(video)}
                className={`bg-gray-800 rounded-lg overflow-hidden hover:scale-105 cursor-pointer border-2 transition-all ${
                  selectedVideo?.video_id === video.video_id 
                    ? 'border-green-500 ring-2 ring-green-500/30' 
                    : 'border-gray-700 hover:border-orange-500'
                }`}
              >
                <div className="relative aspect-video bg-gray-700">
                  <img 
                    src={`https://img.youtube.com/vi/${video.video_id}/mqdefault.jpg`}
                    alt={video.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="320" height="180" fill="%23374151"%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%239CA3AF"%3ENo Image%3C/text%3E%3C/svg%3E';
                    }}
                  />
                  <div className="absolute top-2 left-2 bg-black/70 px-2 py-1 rounded text-xs font-bold text-white">
                    #{index + 1}
                  </div>
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-sm mb-2 line-clamp-2 leading-tight">
                    {video.title}
                  </h3>
                  <p className="text-xs text-gray-400 mb-3">{video.channel}</p>
                  
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-blue-400">👁 {video.views?.toLocaleString()}</span>
                    <div className="bg-orange-900/50 border border-orange-500/30 px-3 py-1 rounded-full">
                      <span className="text-orange-400 font-bold">
                        📈 {video.trend_score ? Math.round(video.trend_score).toLocaleString() : '0'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">
                      {video.game_name || video.query}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* SAĞ: Insight Paneli */}
        <aside className="w-96 border-l border-gray-700 p-6 bg-gray-850 overflow-auto">
          {selectedVideo ? (
            <div>
              <div className="relative aspect-video bg-gray-700 rounded-lg overflow-hidden mb-4">
                <img 
                  src={`https://img.youtube.com/vi/${selectedVideo.video_id}/mqdefault.jpg`}
                  alt={selectedVideo.title}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <h2 className="text-lg font-bold mb-2 text-white">{selectedVideo.title}</h2>
              <p className="text-sm text-gray-400 mb-4">{selectedVideo.channel}</p>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400 text-sm">👁 Görüntüleme</span>
                  <span className="font-bold text-blue-400">{selectedVideo.views?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400 text-sm">📈 Trend Skoru</span>
                  <span className="font-bold text-orange-400">
                    {selectedVideo.trend_score ? Math.round(selectedVideo.trend_score).toLocaleString() : '0'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400 text-sm">📅 Yayın Tarihi</span>
                  <span className="font-bold text-white">
                    {new Date(selectedVideo.published_at).toLocaleDateString('tr-TR')}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400 text-sm">🎮 Oyun</span>
                  <span className="font-bold text-green-400">
                    {selectedVideo.game_name || selectedVideo.query}
                  </span>
                </div>
              </div>
              
              <a 
                href={`https://youtube.com/watch?v=${selectedVideo.video_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-red-600 hover:bg-red-700 text-white text-center py-3 rounded-lg font-bold transition-colors"
              >
                🎬 YouTube'da İzle
              </a>
            </div>
          ) : (
            <div>
              {/* 🧠 İÇERİK FİKİRLERİ PANELİ */}
              <h2 className="text-lg font-bold mb-4 text-purple-400">🧠 İçerik Fikirleri</h2>
              
              {selectedGame === 'Tümü' ? (
                // Tüm oyunlar için
                games.filter(g => g !== 'Tümü').map(game => {
                  const gamePats = patterns.filter(p => p.game_name === game).slice(0, 3);
                  return (
                    <div key={game} className="mb-4 p-3 bg-gray-800 rounded-lg border border-gray-700">
                      <h3 className="font-bold text-sm text-green-400 mb-2">{game}</h3>
                      <div className="space-y-1">
                        {gamePats.map(p => (
                          <div key={p.pattern} className="flex justify-between text-xs">
                            <span className="text-gray-300">"{p.pattern}"</span>
                            <span className="text-orange-400 font-bold">{p.count} video</span>
                          </div>
                        ))}
                        {gamePats.length === 0 && (
                          <span className="text-gray-500 text-xs">Veri yok</span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                // Seçili oyun için detaylı
                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                  <h3 className="font-bold text-lg text-green-400 mb-3">{selectedGame}</h3>
                  <p className="text-xs text-gray-400 mb-3">En çok kullanılan başlık kalıpları:</p>
                  
                  <div className="space-y-2">
                    {gamePatterns.slice(0, 5).map((p, i) => (
                      <div key={p.pattern} className="flex items-center gap-3 p-2 bg-gray-700 rounded">
                        <span className="text-lg font-bold text-gray-500">#{i + 1}</span>
                        <div className="flex-1">
                          <span className="text-sm text-white">"{p.pattern}"</span>
                        </div>
                        <span className="text-orange-400 font-bold text-sm">{p.count}</span>
                      </div>
                    ))}
                    {gamePatterns.length === 0 && (
                      <span className="text-gray-500 text-sm">Bu oyun için kalıp verisi yok</span>
                    )}
                  </div>
                  
                  <div className="mt-4 p-3 bg-gray-900 rounded border border-gray-600">
                    <p className="text-xs text-gray-400">
                      💡 <strong>İpucu:</strong> Bu kalıpları kullanan videolar daha fazla izlenme alıyor!
                    </p>
                  </div>
                </div>
              )}
              
              {/* Özet */}
              <div className="mt-6 p-4 bg-gray-800 rounded-lg border border-gray-700">
                <h3 className="text-sm font-bold text-gray-300 mb-2">📊 Özet</h3>
                <div className="space-y-1 text-xs text-gray-400">
                  <div className="flex justify-between">
                    <span>Toplam Video:</span>
                    <span className="text-white">{videos.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Oyun Sayısı:</span>
                    <span className="text-white">{games.length - 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Toplam İzlenme:</span>
                    <span className="text-white">
                      {videos.reduce((sum, v) => sum + (v.views || 0), 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}