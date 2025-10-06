export const buildLatihanSoalUrl = ({ kategori, level }) => {
    const params = new URLSearchParams({ kategori, level });
    return `/latihan-soal?${params.toString()}`;
  };
  