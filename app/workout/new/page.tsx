"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const EX_KEY = "training.exercises.v1";
const WORKOUT_KEY = "training.workouts.v1";
const DRAFT_KEY = "training.workoutDraft.v1"; // ★追加：入力途中の下書き

type SetEntry = { id: number; weight: string; reps: string };

function defaultSets(): SetEntry[] {
  const base = Date.now();
  return [
    { id: base, weight: "", reps: "" },
    { id: base + 1, weight: "", reps: "" },
    { id: base + 2, weight: "", reps: "" },
  ];
}

export default function NewWorkoutPage() {
  const router = useRouter();

  const [exercises, setExercises] = useState<string[]>([]);
  const [selected, setSelected] = useState("");

  const [sets, setSets] = useState<SetEntry[]>(defaultSets());

  // ★追加：初期ロード済みか（下書き保存の上書き事故を防ぐ）
  const [loaded, setLoaded] = useState(false);

  // 初回：種目を読み込む
  useEffect(() => {
    const saved = localStorage.getItem(EX_KEY);
    const list = saved ? (JSON.parse(saved) as string[]) : [];
    setExercises(list);

    // 先に下書きを復元したいので、ここではselectedを仮セットだけ
    setSelected(list[0] ?? "");
  }, []);

  // ★追加：初回：下書きを復元（あれば優先）
  useEffect(() => {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      try {
        const draft = JSON.parse(raw) as { selected?: string; sets?: SetEntry[] };

        if (typeof draft.selected === "string") {
          setSelected(draft.selected);
        }

        if (Array.isArray(draft.sets) && draft.sets.length > 0) {
          setSets(draft.sets);
        }
      } catch {
        // 壊れてたら無視
      }
    }
    setLoaded(true);
  }, []);

  // ★追加：変更のたびに下書き保存（初回ロード完了後だけ）
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ selected, sets }));
  }, [selected, sets, loaded]);

  const canSave = useMemo(() => {
    if (!selected) return false;
    return sets.some((s) => s.weight.trim() !== "" && s.reps.trim() !== "");
  }, [selected, sets]);

  const addSet = () => {
    setSets((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), weight: "", reps: "" },
    ]);
  };

  const removeSet = (id: number) => {
    setSets((prev) => prev.filter((s) => s.id !== id));
  };

  const updateSet = (id: number, patch: Partial<SetEntry>) => {
    setSets((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const saveWorkout = () => {
    if (!canSave) return;

    const cleaned = sets
      .map((s) => ({ weight: s.weight.trim(), reps: s.reps.trim() }))
      .filter((s) => s.weight !== "" && s.reps !== "");

    const workout = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      exercise: selected,
      sets: cleaned,
    };

    const saved = localStorage.getItem(WORKOUT_KEY);
    const list = saved ? JSON.parse(saved) : [];

    localStorage.setItem(WORKOUT_KEY, JSON.stringify([workout, ...list]));

    // ★追加：保存できたら下書きは消す（次回に残らないように）
    localStorage.removeItem(DRAFT_KEY);

    router.push("/");
  };

  return (
    <main style={{ padding: 20 }}>
      <h1 style={{ fontSize: "28px", marginBottom: "16px" }}>記録する</h1>

      {exercises.length === 0 ? (
        <p style={{ fontSize: "18px" }}>先に種目を追加してください</p>
      ) : (
        <>
          <div style={{ marginBottom: 12 }}>
            <label style={{ marginRight: 8, fontSize: "18px", fontWeight: "bold" }}>
              種目：
            </label>
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              style={{
                padding: "14px",
                fontSize: "18px",
                borderRadius: "10px",
                width: "100%",
              }}
            >
              {exercises.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>

          <h2 style={{ margin: "12px 0 8px", fontSize: "20px" }}>セット</h2>

          {sets.map((s, idx) => (
            <div
              key={s.id}
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <span style={{ width: 90, fontSize: "18px", fontWeight: "bold" }}>
                {idx + 1}セット目
              </span>

              <input
                type="number"
                inputMode="numeric"
                placeholder="重量(kg)"
                value={s.weight}
                onChange={(e) => updateSet(s.id, { weight: e.target.value })}
                style={{
                  padding: "14px",
                  fontSize: "18px",
                  borderRadius: "10px",
                  width: "100%",
                }}
              />

              <input
                type="number"
                inputMode="numeric"
                placeholder="回数"
                value={s.reps}
                onChange={(e) => updateSet(s.id, { reps: e.target.value })}
                style={{
                  padding: "14px",
                  fontSize: "18px",
                  borderRadius: "10px",
                  width: "100%",
                }}
              />

              <button
                onClick={() => removeSet(s.id)}
                disabled={sets.length === 1}
                style={{
                  padding: "12px 12px",
                  fontSize: "16px",
                  borderRadius: "10px",
                }}
              >
                削除
              </button>
            </div>
          ))}

          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
            <button
              onClick={addSet}
              style={{
                padding: "16px",
                fontSize: "18px",
                borderRadius: "12px",
                width: "100%",
              }}
            >
              ＋ セット追加
            </button>

            <button
              onClick={saveWorkout}
              disabled={!canSave}
              style={{
                padding: "16px",
                fontSize: "18px",
                borderRadius: "12px",
                width: "100%",
                backgroundColor: "#0070f3",
                color: "white",
                border: "none",
                fontWeight: "bold",
                opacity: canSave ? 1 : 0.6,
              }}
            >
              保存
            </button>
          </div>

          {!canSave ? (
            <p style={{ marginTop: 10, color: "#666", fontSize: "16px" }}>
              ※重量と回数が入ったセットが1つ以上必要です
            </p>
          ) : null}

          <p style={{ marginTop: 12, color: "#666", fontSize: "14px" }}>
            ※入力内容は自動で下書き保存されます（画面ロックしても復帰できます）
          </p>
        </>
      )}
    </main>
  );
}