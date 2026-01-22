import { useEffect, useState } from "react";

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_KEY;

export default function App() {
  const [food, setFood] = useState("");
  const [result, setResult] = useState("");
  const [locked, setLocked] = useState(false);

  const todayKey = `calories_${new Date().toISOString().split("T")[0]}`;

  useEffect(() => {
    const saved = localStorage.getItem(todayKey);
    if (saved) {
      setResult(saved);
      setLocked(true);
    }
  }, []);

  const estimateCalories = async () => {
    if (!food.trim()) return;

    const prompt = `
You are a calorie estimation engine.

User:
- Male
- 21 years old
- Indian food
- Goal: fat loss

Assume:
- Normal Indian home cooking
- Not low-oil
- Regular sugar in chai
- Visible ghee applied on rotis

Food eaten today:
${food}

Return ONLY this sentence format:
"You consumed approximately XXXX kcal today."

Rules:
- Replace XXXX with a number
- No extra text
- No advice
- No explanations
`;


    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
      }),
    });

    const data = await res.json();
    const output = data.choices[0].message.content;
    const calories = output.match(/\d+/)[0];

    localStorage.setItem(todayKey, calories);
    setResult(`You consumed approximately ${calories} kcal today.`);
    setLocked(true);
  };

  return (
    <div
      style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}
    >
      <h2>Daily Calorie Estimator</h2>

      <textarea
        rows={5}
        placeholder="Enter everything you ate today..."
        value={food}
        onChange={(e) => setFood(e.target.value)}
        disabled={locked}
        style={{ width: "100%", padding: 10 }}
      />

      <button
        onClick={estimateCalories}
        disabled={locked}
        style={{ marginTop: 10, padding: "10px 20px" }}
      >
        {locked ? "Submitted for today" : "Estimate Calories"}
      </button>

      {result && (
        <div style={{ marginTop: 20 }}>
          <h4>Result</h4>
          <p>{result}</p>
        </div>
      )}
    </div>
  );
}
