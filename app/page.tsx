export default function Home() {
  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* SOL: Oyun Listesi */}
      <aside className="w-64 border-r border-gray-700 p-4">
        <h2 className="text-lg font-bold mb-4 text-green-400">🎮 Oyunlar</h2>
        <ul className="space-y-2">
          <li className="p-2 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer">Minecraft</li>
          <li className="p-2 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer">GTA V</li>
          <li className="p-2 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer">Valorant</li>
          <li className="p-2 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer">League of Legends</li>
        </ul>
      </aside>

      {/* ORTA: Video Listesi */}
      <main className="flex-1 p-4 overflow-auto">
        <h2 className="text-lg font-bold mb-4 text-blue-400">📈 Trend Videolar</h2>
        <div className="space-y-3">
          <div className="p-4 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer border-l-4 border-green-500">
            <h3 className="font-semibold">Video Başlığı 1</h3>
            <p className="text-sm text-gray-400">Kanal Adı • 1.2M görüntüleme • Trend Skoru: 95</p>
          </div>
          <div className="p-4 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer border-l-4 border-yellow-500">
            <h3 className="font-semibold">Video Başlığı 2</h3>
            <p className="text-sm text-gray-400">Kanal Adı • 890K görüntüleme • Trend Skoru: 82</p>
          </div>
          <div className="p-4 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer border-l-4 border-red-500">
            <h3 className="font-semibold">Video Başlığı 3</h3>
            <p className="text-sm text-gray-400">Kanal Adı • 500K görüntüleme • Trend Skoru: 67</p>
          </div>
        </div>
      </main>

      {/* SAĞ: Detay Panel */}
      <aside className="w-80 border-l border-gray-700 p-4">
        <h2 className="text-lg font-bold mb-4 text-purple-400">📊 Detaylar</h2>
        <div className="p-4 rounded bg-gray-800">
          <p className="text-gray-400 mb-2">Bir video seçin...</p>
          <div className="mt-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400">Görüntüleme:</span>
              <span className="font-mono">-</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Beğeni:</span>
              <span className="font-mono">-</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Yorum:</span>
              <span className="font-mono">-</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Trend Skoru:</span>
              <span className="font-mono text-green-400">-</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}