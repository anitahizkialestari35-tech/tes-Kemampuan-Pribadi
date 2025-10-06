# backend/utils/usesoal.py
import random
import json
import os
from typing import List, Dict, Any, Optional
from threading import Lock

_DEFAULT_FILE = os.path.join(os.path.dirname(__file__), "data_soal.json")
_DATA_DIR_CATEGORIES = os.path.normpath(os.path.join(os.path.dirname(__file__), "../data/kategori"))

class useSoal:
    _jawaban_user_lock = Lock()
    _jawaban_user_store: Dict[str, Dict[str, Dict[str, Dict[int, Any]]]] = {}
    _session_store: Dict[str, Dict[str, Dict[str, Any]]] = {}
    _session_lock = Lock()


    

    @staticmethod
    def _load_from_single_file() -> Dict[str, Any]:
        if not os.path.exists(_DEFAULT_FILE):
            return {}
        with open(_DEFAULT_FILE, "r", encoding="utf-8") as f:
            return json.load(f)

    @staticmethod
    def _load_from_category_file(kategori: str) -> Dict[str, Any]:
        file_path = os.path.join(_DATA_DIR_CATEGORIES, f"{kategori}.json")
        if os.path.exists(file_path):
            with open(file_path, "r", encoding="utf-8") as f:
                return json.load(f)
        return {}

    @classmethod
    def load_data(cls, kategori: Optional[str] = None) -> Dict[str, List[Dict[str, Any]]]:
        if kategori:
            data = cls._load_from_category_file(kategori)
            if data:
                return data
        data = cls._load_from_single_file()
        if not data:
            raise FileNotFoundError("File data soal tidak ditemukan")
        return data

    @staticmethod
    def shuffle_list_copy(items: List[Any]) -> List[Any]:
        arr = items.copy()
        random.shuffle(arr)
        return arr

    @classmethod
    def _init_session_order(cls, session_id: str, kategori: str, level: str, soal_list: List[Dict[str, Any]]):
        key = f"{kategori}|{level}"
        with cls._session_lock:
            cls._session_store.setdefault(session_id, {})
            if key in cls._session_store[session_id]:
                return
            soal_map = {s["id"]: s for s in soal_list}
            order = [s["id"] for s in soal_list]
            random.shuffle(order)
            cls._session_store[session_id][key] = {
                "order": order,
                "soal_map": soal_map
            }

    @classmethod
    def get_session_soal_list(cls, session_id: str, kategori: str, level: str) -> List[Dict[str, Any]]:
        data = cls.load_data(kategori)
        if level not in data:
            raise ValueError(f"Level '{level}' tidak ditemukan di kategori '{kategori}'")
        soal_list = data[level]
        cls._init_session_order(session_id, kategori, level, soal_list)
        key = f"{kategori}|{level}"
        sess = cls._session_store[session_id][key]
        ordered = [sess["soal_map"][sid] for sid in sess["order"]]

        ordered_shuffled = []
        for s in ordered:
            copied = dict(s)
            pilihan_dict = copied.get("pilihan", {})
            if pilihan_dict:
                # acak pilihan
                items = list(pilihan_dict.items())
                random.shuffle(items)
                copied["pilihan"] = dict(items)
                # tentukan jawaban_index sesuai kunci jawaban_benar
                jawaban = copied.get("jawaban_benar")
                copied["jawaban_index"] = next((i for i, (k, v) in enumerate(items) if k == jawaban), None)
            ordered_shuffled.append(copied)

        return ordered_shuffled

    @classmethod
    def get_single_soal_by_index(cls, session_id: str, kategori: str, level: str, index: int) -> Optional[Dict[str, Any]]:
        lst = cls.get_session_soal_list(session_id, kategori, level)
        if index < 0 or index >= len(lst):
            return None
        return lst[index]

    @classmethod
    def save_jawaban(cls, session_id: str, kategori: str, level: str, soal_id: int, jawaban_user: Any):
        with cls._jawaban_user_lock:
            cls._jawaban_user_store.setdefault(session_id, {}).setdefault(kategori, {}).setdefault(level, {})[soal_id] = jawaban_user

    @classmethod
    def get_jawaban_user(cls, session_id: str, kategori: str, level: str) -> Dict[int, Any]:
        return cls._jawaban_user_store.get(session_id, {}).get(kategori, {}).get(level, {})

    @classmethod
    def hitung_progres(cls, session_id: str, kategori: str, level: str) -> Dict[str, Any]:
        data = cls.load_data(kategori)
        soal_list = data.get(level, [])
        jawaban_user = cls.get_jawaban_user(session_id, kategori, level)

        total_soal = len(soal_list)
        sudah_jawab = len(jawaban_user)
        benar = 0
        salah = 0

        id_to_jawaban_benar = {s["id"]: s["jawaban_benar"] for s in soal_list}

        for soal_id, jawaban in jawaban_user.items():
            if soal_id in id_to_jawaban_benar:
                if jawaban == id_to_jawaban_benar[soal_id]:
                    benar += 1
                else:
                    salah += 1

        return {
            "total_soal": total_soal,
            "sudah_jawab": sudah_jawab,
            "benar": benar,
            "salah": salah
        }
