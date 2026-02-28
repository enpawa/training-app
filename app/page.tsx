"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const WORKOUT_KEY = "training.workouts.v1";

type Workout = {
  id: number;
  date: string;
  exercise: string;
  sets: { weight: string; reps: string }[];
};

export default function Home() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(WORKOUT_KEY);
    if (saved) setWorkouts(JSON.parse(saved));
  }, []);

  return (
    <main style={{ padding: 20 }}>
      <h1>筋トレ記録</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 20 }}>

  <Link
    href="/exercises"
    style={{
      padding: "18px",
      fontSize: "18px",
      textAlign: "center",
      backgroundColor: "#222",
      color: "white",
      borderRadius: "12px",
      textDecoration: "none",
      fontWeight: "bold"
    }}
  >
    種目追加
  </Link>

  <Link
    href="/workout/new"
    style={{
      padding: "18px",
      fontSize: "18px",
      textAlign: "center",
      backgroundColor: "#0070f3",
      color: "white",
      borderRadius: "12px",
      textDecoration: "none",
      fontWeight: "bold"
    }}
  >
    記録する
  </Link>

</div>

      <h2>最近の記録</h2>

      {workouts.length === 0 ? (
        <p>まだ記録がありません</p>
      ) : (
        <ul>
          {workouts.map((w) => (
            <li key={w.id} style={{ marginBottom: 10 }}>
              <div>
                {w.date} - <b>{w.exercise}</b>
              </div>
              <div>
                {w.sets.map((s) => `${s.weight}kg×${s.reps}`).join(" , ")}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}