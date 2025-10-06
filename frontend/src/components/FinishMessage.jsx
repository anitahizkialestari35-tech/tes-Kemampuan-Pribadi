export default function FinishMessage({ skor, total, benar, salah, tidakTerjawab, waktu, onKembali }) {
  return (
    <div className="max-w-md mx-auto text-center mt-12 bg-white rounded-lg shadow p-6">
      <h1 className="text-2xl font-bold mb-4 text-green-600">Latihan Selesai!</h1>
      <p className="text-lg mb-1">Waktu: <span className="font-semibold">{waktu}</span></p>
      <p className="text-lg mb-1">Skor: <span className="font-semibold">{skor}%</span></p>
      
      <div className="text-lg mb-6 space-y-1">
        <p>Benar: <span className="font-semibold">{benar}</span></p>
        <p>Salah: <span className="font-semibold">{salah}</span></p>
        <p>Tidak Terjawab: <span className="font-semibold">{tidakTerjawab}</span></p>
        <p>Total Soal: <span className="font-semibold">{total}</span></p>
      </div>

      <button
        onClick={onKembali}
        className="bg-blue-500 text-white py-2 px-6 rounded hover:bg-blue-600"
      >
        Kembali ke Beranda
      </button>
    </div>
  );
}
