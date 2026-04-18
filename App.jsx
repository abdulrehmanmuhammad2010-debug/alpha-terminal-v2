
import { useEffect, useState } from "react";

const BACKEND = "https://YOUR-BACKEND.onrender.com";

export default function App() {
  const [tokens, setTokens] = useState([]);

  useEffect(() => {
    fetch(`${BACKEND}/new`)
      .then(r => r.json())
      .then(setTokens);
  }, []);

  return (
    <div style={{ background: "#05070d", color: "white", minHeight: "100vh", padding: 20 }}>
      <h1>⚡ Alpha Terminal V2</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 10 }}>
        {tokens.map((t,i)=>(
          <div key={i} style={{ background: "#111", padding: 10, borderRadius: 10 }}>
            <h3>{t.symbol}</h3>
            <p>Risk: {t.risk}/100</p>
            {(t.why||[]).map((x,j)=>(<div key={j}>• {x}</div>))}
          </div>
        ))}
      </div>
    </div>
  );
}
