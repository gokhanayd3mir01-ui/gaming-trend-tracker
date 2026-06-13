import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function Home() {
  // Hızlı çekim: sadece 50 video, views'e göre sıralı
  const { data: videos, error } = await supabase
    .from('videos')
    .select('*')
    .order('views', { ascending: false })
    .limit(50);

  if (error) {
    return <div className="text-white p-4">Hata: {error.message}</div>;
  }

  // Oyunları grupla (query sütunundan)
  const games = [...new Set(videos?.map(v => v.query) || [])];

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* SOL: Oyun Listesi */}
      <aside className="w-64 border-r border-gray-700 p-4 overflow-auto">
        <h2 className="text-lg font-bold mb-4 text-green-400">🎮 Oyunlar</h2>
        <ul className="space-y-2">
          <li className="p-2 rounded bg-green-800 font-bold cursor-pointer">Tümü</li>
          {games.map(game => (
            <li key={game} className="p-2 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer">
              {game}
            </li>
          ))}
        </ul>
      </aside>

      {/* ORTA: Video Listesi */}
      <main className="flex-1 p-4 overflow-auto">
        <h2 className="text-lg font-bold mb-4 text-blue-400">
          📈 Trend Videolar ({videos?.length || 0})
        </h2>
        <div className="space-y-3">
          {videos?.map(video => (
            <div key={video.video_id} className="p-4 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer border-l-4 border-blue-500">
              <h3 className="font-semibold text-sm">{video.title}</h3>
              <p className="text-xs text-gray-400 mt-1">
                {video.channel} • {video.views?.toLocaleString()} görüntüleme
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Sorgu: {video.query}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* SAĞ: Detay Panel */}
      <aside className="w-80 border-l border-gray-700 p-4">
        <h2 className="text-lg font-bold mb-4 text-purple-400">📊 Detaylar</h2>
        <div className="p-4 rounded bg-gray-800">
          <p className="text-gray-400 text-sm">Bir video seçin...</p>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Toplam Video:</span>
              <span className="font-mono">{videos?.length || 0}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}