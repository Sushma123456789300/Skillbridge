import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function RecommendationsHistory() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("recommendations_ai")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setHistory(data);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>AI Recommendations History</h1>

      {history.length === 0 ? (
        <p>No history found</p>
      ) : (
        history.map((item) => (
          <div
            key={item.id}
            style={{
              border: "1px solid gray",
              marginBottom: 10,
              padding: 10,
            }}
          >
            <p><b>Skills:</b> {item.skills}</p>
            <pre>{item.result}</pre>
            <small>{item.created_at}</small>
          </div>
        ))
      )}
    </div>
  );
}

export default RecommendationsHistory;