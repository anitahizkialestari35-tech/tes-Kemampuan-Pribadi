export default function RiwayatTable({ riwayat }) {
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border rounded shadow">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="py-2 px-4">Waktu</th>
              <th className="py-2 px-4">Kategori</th>
              <th className="py-2 px-4">Level</th>
              <th className="py-2 px-4">Skor</th>
              <th className="py-2 px-4">Benar/Total</th>
            </tr>
          </thead>
          <tbody>
            {riwayat.map((sesi, i) => (
              <tr key={i} className="border-t">
                <td className="py-2 px-4">{sesi.waktu}</td>
                <td className="py-2 px-4 capitalize">{sesi.kategori}</td>
                <td className="py-2 px-4">{sesi.level}</td>
                <td className="py-2 px-4">{sesi.skor}%</td>
                <td className="py-2 px-4">{sesi.benar}/{sesi.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  