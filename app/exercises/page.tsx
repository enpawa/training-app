"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const KEY = "training.exercises.v1";

export default function ExercisesPage() {
  const router = useRouter();  
  const [name, setName] = useState("");
  const [list, setList] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false); // ← 追加：初期ロード済みか

  // 初回に読み込み
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) {
      try {
        setList(JSON.parse(saved));
      } catch {
        setList([]);
      }
    }
    setLoaded(true); // ← 読み込み完了
  }, []);

  // listが変わるたび保存（ただし初回ロード前は保存しない）
  useEffect(() => {
    if (!loaded) return; // ← ここが重要
    localStorage.setItem(KEY, JSON.stringify(list));
  }, [list, loaded]);

  const addExercise = () => {
  const n = name.trim();
  if (!n) return;

  const newList = [n, ...list];
  setList(newList);
  localStorage.setItem(KEY, JSON.stringify(newList));

  router.push("/"); // ← ホームへ移動
};

  const removeExercise = (index: number) => {
    setList((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <main style={{ padding: 20 }}>
      <h1 style={{ fontSize: "28px", marginBottom: 16 }}>種目追加</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例：ベンチプレス"
          style={{
            padding: "16px",
            fontSize: "18px",
            borderRadius: "10px",
            border: "1px solid #ccc",
          }}
        />

        <button
          onClick={addExercise}
          style={{
            padding: "16px",
            fontSize: "18px",
            borderRadius: "10px",
            backgroundColor: "#0070f3",
            color: "white",
            border: "none",
            fontWeight: "bold",
          }}
        >
          追加
        </button>
      </div>

      {list.length === 0 ? (
        <p style={{ fontSize: "18px" }}>まだ種目がありません</p>
      ) : (
        <ul style={{ paddingLeft: 0, listStyle: "none" }}>
          {list.map((item, index) => (
            <li
              key={index}
              style={{
                marginBottom: 12,
                padding: "16px",
                fontSize: "20px",
                fontWeight: "bold",
                backgroundColor: "#f2f2f2",
                borderRadius: "12px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>{item}</span>

              <button
                onClick={() => removeExercise(index)}
                style={{
                  padding: "10px 14px",
                  fontSize: "14px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#ff4d4f",
                  color: "white",
                }}
              >
                削除
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}