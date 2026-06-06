import { useState } from 'react';

export function SizeAdvisor() {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [result, setResult] = useState<string | null>(null);

  function advise() {
    const h = Number(height);
    const w = Number(weight);
    if (!h || !w) {
      setResult('Vui lòng nhập chiều cao và cân nặng để nhận gợi ý.');
      return;
    }

    // simple demo heuristic
    const bmi = w / ((h / 100) * (h / 100));
    let rec = 'M';
    if (bmi < 18.5) rec = 'S';
    else if (bmi >= 25) rec = 'L';
    setResult(`Gợi ý size: ${rec} (BMI ${bmi.toFixed(1)}) — chỉ là demo.`);
  }

  return (
    <div className="size-advisor">
      <h3>AI Size Advisor (demo)</h3>
      <div className="size-form">
        <input placeholder="Chiều cao (cm)" value={height} onChange={(e) => setHeight(e.target.value)} />
        <input placeholder="Cân nặng (kg)" value={weight} onChange={(e) => setWeight(e.target.value)} />
        <button className="secondary-button" onClick={advise}>Gợi ý</button>
      </div>
      {result && <div className="size-result">{result}</div>}
    </div>
  );
}

export default SizeAdvisor;
