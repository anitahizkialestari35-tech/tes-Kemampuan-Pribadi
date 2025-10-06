
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import KategoriPage from "./pages/KategoriPage";
import LatihanSoalPage from "./pages/LatihanSoalPage";
import ResultPage from "./pages/ResultPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<KategoriPage />} />
        {/* Path param untuk kategori & level */}
        <Route
          path="/latihan-soal/:kategori/:level"
          element={<LatihanSoalPage />}
        />
        <Route path="/result" element={<ResultPage />} />
      </Routes>
    </Router>
  );
}

export default App;
