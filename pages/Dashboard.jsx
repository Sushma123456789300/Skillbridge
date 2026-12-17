import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useNavigate, Link } from "react-router-dom";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("Loading...");
  const navigate = useNavigate();

  useEffect(() => {
    getUser();
  }, []);

  async function getUser() {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) {
      navigate("/login");
      return;
    }

    setUser(user);

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    console.log("PROFILE:", profile);
    console.log("ERROR:", error);

    if (error) {
      setRole("Not Set");
      return;
    }

    setRole(profile?.role || "Not Set");
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1>🚀 Skill Exchange Dashboard</h1>

        {user && (
          <div style={styles.userCard}>
            <p><b>Email:</b> {user.email}</p>
            <p><b>ID:</b> {user.id}</p>
            <p><b>Role:</b> {role}</p>
          </div>
        )}
      </div>

      <div style={styles.grid}>
        {/* COMMON */}
     {role === "teacher" && (
  <Link to="/myskills" style={styles.card}>
    <h3>🎯 My Skills</h3>
    <p>Manage your skill profile</p>
  </Link>
)}
        {/* LEARNER ONLY */}
        {role === "learner" && (
          <>
            <Link to="/browse" style={styles.card}>
              <h3>🔍 Browse Skills</h3>
              <p>Find teachers and request skills</p>
            </Link>

            <Link to="/my-requests" style={styles.card}>
              <h3>📨 My Requests</h3>
              <p>Track requests you have sent</p>
            </Link>
          </>
        )}

        {/* TEACHER ONLY */}
        {role === "teacher" && (
          <Link to="/requests" style={styles.card}>
            <h3>📩 Requests</h3>
            <p>Accept or reject learner requests</p>
          </Link>
        )}

        {/* COMMON */}
        <Link to="/reviews" style={styles.card}>
          <h3>⭐ Reviews</h3>
          <p>See your feedback</p>
        </Link>

        <Link to="/recommendations" style={styles.card}>
          <h3>🤖 AI Recommendations</h3>
          <p>Get smart skill suggestions</p>
        </Link>
      </div>

      <div style={styles.footer}>
        <button onClick={handleLogout} style={styles.logout}>
          Logout
        </button>
      </div>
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

  header: {
    marginBottom: "20px",
  },

  userCard: {
    marginTop: "10px",
    background: "white",
    padding: "15px",
    borderRadius: "12px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "15px",
  },

  card: {
    textDecoration: "none",
    color: "black",
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
  },

  footer: {
    marginTop: "30px",
  },

  logout: {
    padding: "10px 15px",
    border: "none",
    borderRadius: "8px",
    background: "linear-gradient(135deg, #ff4b2b, #ff416c)",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default Dashboard;