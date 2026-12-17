import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function Recommendations() {
  const [mySkills, setMySkills] = useState([]);
  const [aiResult, setAiResult] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("user_skills")
      .select(`skills ( skill_name )`)
      .eq("user_id", user.id);

    if (error) {
      alert(error.message);
      return;
    }

    const skills = data.map(
      (item) => item.skills?.skill_name || ""
    );

    setMySkills(skills);
    callAI(skills, user.id);
  };

  const callAI = async (skills, userId) => {
    setLoading(true);

    try {
      const res = await fetch(
        "https://unlqarjxklrrbplwqqjt.supabase.co/functions/v1/recommend",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ skills, user_id: userId }),
        }
      );

      const data = await res.json();
      setAiResult(data.result);

    } catch (err) {
      setAiResult("Error loading recommendations");
    }

    setLoading(false);
  };

  const trackClick = async (skill) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const cleanSkill = skill.replace(/^\d+\.\s*/, "").trim();

    await supabase.from("skill_interaction").insert({
      user_id: user.id,
      skill: "general",
      recommended_skill: cleanSkill,
      clicked: true,
    });

    alert(`Saved: ${cleanSkill}`);
  };

  const parsedResults = aiResult
    ? aiResult.split("\n").map(i => i.replace(/^\d+\.\s*/, "").trim()).filter(Boolean)
    : [];

  return (
    <div style={styles.page}>
      
      {/* LEFT */}
      <div style={styles.left}>
        <div style={styles.profileCard}>
          <h2>👤 My Skills</h2>

          {mySkills.map((skill, i) => (
            <div key={i} style={styles.skill}>
              {skill}
            </div>
          ))}
        </div>
      </div>

      {/* CENTER */}
      <div style={styles.center}>
        <h2 style={styles.title}>🚀 AI Recommendations</h2>

        {loading && <p style={{ color: "#555" }}>Generating AI suggestions...</p>}

        {parsedResults.map((item, i) => (
          <div
            key={i}
            onClick={() => trackClick(item)}
            style={styles.card}
          >
            <div style={styles.aiTag}>AI SUGGESTION</div>
            <div style={styles.text}>{item}</div>
          </div>
        ))}
      </div>

      {/* RIGHT */}
      <div style={styles.right}>
        <div style={styles.info}>
          💡 Click skills to improve AI accuracy
        </div>

        <div style={styles.infoBlue}>
          📈 More interactions = better recommendations
        </div>
      </div>
    </div>
  );
}

/* ---------------- STYLES ---------------- */
const styles = {
  page: {
    display: "flex",
    gap: "20px",
    padding: "20px",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #eef2f7, #f8f9fb)",
    fontFamily: "Arial",
  },

  left: {
    width: "22%",
  },

  center: {
    width: "56%",
  },

  right: {
    width: "22%",
  },

  profileCard: {
    background: "white",
    padding: "15px",
    borderRadius: "12px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
  },

  skill: {
    display: "inline-block",
    background: "linear-gradient(135deg, #4facfe, #00f2fe)",
    color: "white",
    padding: "6px 10px",
    borderRadius: "20px",
    margin: "5px",
    fontSize: "12px",
  },

  title: {
    marginBottom: "15px",
    color: "#222",
  },

  card: {
    background: "white",
    padding: "15px",
    borderRadius: "12px",
    marginBottom: "15px",
    cursor: "pointer",
    boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
    transition: "0.2s",
  },

  aiTag: {
    fontSize: "10px",
    color: "#4facfe",
    fontWeight: "bold",
    marginBottom: "8px",
  },

  text: {
    fontSize: "16px",
    color: "#333",
  },

  info: {
    background: "#fff3cd",
    padding: "12px",
    borderRadius: "10px",
    marginBottom: "10px",
  },

  infoBlue: {
    background: "#d1ecf1",
    padding: "12px",
    borderRadius: "10px",
  },
};

export default Recommendations;