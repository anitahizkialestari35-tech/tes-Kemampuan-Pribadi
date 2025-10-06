import React, { useEffect } from "react";
import useHistoryStore from "../store/useHistoryStore";
import HistoryList from "../components/HistoryList";

export default function HistoryPage() {
  const { history, fetchHistory } = useHistoryStore();

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return (
    <div className="p-5">
      <h1 className="text-xl font-bold mb-4">Riwayat Latihan</h1>
      <HistoryList history={history} />
    </div>
  );
}
