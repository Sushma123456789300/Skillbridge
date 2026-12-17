import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function MySessions() {
  const [sessions, setSessions] = useState([]);
  const [userId, setUserId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    setUserId(user.id);

    const { data, error } = await supabase
      .from("sessions")
      .select(`
        session_id,
        status,
        teacher_id,
        learner_id,
        skills (
          skill_name
        )
      `)
      .eq("learner_id", user.id); // 🔥 STRICT LEARNER FILTER

    if (error) {
      alert(error.message);
      return;
    }

    setSessions(data || []);
  };

  const markCompleted = async (sessionId, teacherId) => {
    const { error } = await supabase
      .from("sessions")
      .update({ status: "completed" })
      .eq("session_id", sessionId);

    if (error) {
      alert(error.message);
      return;
    }

    const { data: teacherData } = await supabase
      .from("users")
      .select("credits")
      .eq("id", teacherId)
      .single();

    const newCredits = (teacherData?.credits || 0) + 10;

    await supabase
      .from("users")
      .update({ credits: newCredits })
      .eq("id", teacherId);

    alert("Session completed!");
    navigate(`/review/${sessionId}`);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "accepted":
        return { bg: "#d1fae5", color: "#065f46" };
      case "completed":
        return { bg: "#dbeafe", color: "#1e40af" };
      case "rejected":
        return { bg: "#fee2e2", color: "#991b1b" };
      default:
        return { bg: "#fef3c7", color: "#92400e" };
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>🧑‍💻 My Learning Sessions</h1>

      {sessions.length === 0 ? (
        <div style={styles.empty}>No sessions found</div>
      ) : (
        <div style={styles.grid}>
          {sessions.map((session) => {
            const statusStyle = getStatusStyle(session.status);

            return (
              <div key={session.session_id} style={styles.card}>
                
                <div style={styles.header}>
                  <div style={styles.avatar}>🎯</div>

                  <div>
                    <h3 style={{ margin: 0 }}>
                      {session.skills?.skill_name}
                    </h3>
                    <p style={styles.subtext}>
                      Session ID: {session.session_id}
                    </p>
                  </div>
                </div>

                <span
                  style={{
                    ...styles.status,
                    background: statusStyle.bg,
                    color: statusStyle.color,
                  }}
                >
                  {session.status}
                </span>

                {/* ONLY learner actions */}
                {session.status === "accepted" && (
                  <button
                    style={styles.button}
                    onClick={() =>
                      markCompleted(session.session_id, session.teacher_id)
                    }
                  >
                    ✔ Mark Completed
                  </button>
                )}

                {session.status === "completed" && (
                  <div style={styles.done}>
                    🎉 Completed — Review pending
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "20px",
    fontFamily: "Arial",
    background: "linear-gradient(135deg, #eef2f7, #f8f9fb)",
  },
  title: { marginBottom: "20px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "15px",
  },
  card: {
    background: "white",
    padding: "15px",
    borderRadius: "12px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
  },
  header: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
    marginBottom: "10px",
  },
  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #4facfe, #00f2fe)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
  },
  subtext: { fontSize: "12px", color: "gray" },
  status: {
    display: "inline-block",
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    marginBottom: "10px",
  },
  button: {
    width: "100%",
    padding: "10px",
    border: "none",
    borderRadius: "8px",
    background: "linear-gradient(135deg, #4facfe, #00f2fe)",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "10px",
  },
  done: {
    marginTop: "10px",
    fontSize: "13px",
    color: "#16a34a",
    fontWeight: "bold",
  },
  empty: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
  },
};

export default MySessions;