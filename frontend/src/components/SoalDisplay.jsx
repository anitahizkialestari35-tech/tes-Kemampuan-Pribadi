export default function SoalDisplay({ nomor, total, deskripsi }) {
    return (
      <div className="my-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500">Soal nomor {nomor} / {total}</span>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-gray-800 text-base leading-relaxed">{deskripsi}</p>
        </div>
      </div>
    );
  }
  