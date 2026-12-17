import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function BrowseSkills() {
  const [skills, setSkills] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(false);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    setLoading(true);

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    const user = authData?.user;

    if (authError || !user) {
      console.log("AUTH ERROR:", authError);
      setLoading(false);
      return;
    }

    setCurrentUserId(user.id);

    // get role
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.log("PROFILE ERROR:", profileError);
    }

    setRole(profile?.role || "learner");

    // get skills + profiles
    const { data, error } = await supabase
  .from("user_skills")
  .select(`
    user_id,
    skill_id,
    skills (
      skill_name,
      category
    )
  `);

    if (error) {
      console.log("SKILLS ERROR:", error);
      setLoading(false);
      return;
    }

    setSkills(data || []);
    setLoading(false);
  };

  // =========================
  // REQUEST FUNCTION (FIXED)
  // =========================
  const requestSkill = async (teacherId, skillId) => {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) {
      alert("Please login first");
      return;
    }

    if (!teacherId || !skillId) {
      alert("Missing data (teacherId or skillId)");
      return;
    }

    if (user.id === teacherId) {
      alert("You cannot request yourself");
      return;
    }

    if (requestLoading) return;

    setRequestLoading(true);

    console.log("📤 REQUEST SENDING:", {
      sender_id: user.id,
      receiver_id: teacherId,
      skill_id: skillId,
    });

    // check duplicate
    const { data: existing, error: checkError } = await supabase
      .from("skill_requests")
      .select("id")
      .eq("sender_id", user.id)
      .eq("receiver_id", teacherId)
      .eq("skill_id", skillId);

    if (checkError) {
      console.log("CHECK ERROR:", checkError);
    }

    if (existing && existing.length > 0) {
      alert("Request already sent!");
      setRequestLoading(false);
      return;
    }

    // INSERT REQUEST
    const { data: insertData, error: insertError } = await supabase
      .from("skill_requests")
      .insert([
        {
          sender_id: user.id,
          receiver_id: teacherId,
          skill_id: skillId,
          status: "pending",
        },
      ])
      .select();

    setRequestLoading(false);

    console.log("INSERT RESULT:", insertData);
    console.log("INSERT ERROR:", insertError);

    if (insertError) {
      alert(insertError.message);
      return;
    }

    alert("Request sent successfully!");
  };

  const canRequest = (item) => {
    return (
      role === "learner" &&
      currentUserId &&
      item.user_id &&
      currentUserId !== item.user_id
    );
  };

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={styles.page}>
      <h1>🔍 Browse Skills</h1>

      {skills.length === 0 ? (
        <p>No teacher skills available</p>
      ) : (
        <div style={styles.grid}>
          {skills.map((item, index) => (
            <div key={index} style={styles.card}>
              <h3>{item.profiles?.full_name}</h3>

              <p style={{ fontSize: 12, color: "gray" }}>
                {item.profiles?.role}
              </p>

              <div style={styles.skillBox}>
                <span style={styles.skill}>
                  {item.skills?.skill_name}
                </span>

                <span style={styles.category}>
                  {item.skills?.category}
                </span>
              </div>

              {canRequest(item) && (
                <button
                  style={{
                    ...styles.button,
                    opacity: requestLoading ? 0.6 : 1,
                  }}
                  onClick={() =>
                    requestSkill(item.user_id, item.skill_id)
                  }
                  disabled={requestLoading}
                >
                  {requestLoading ? "Sending..." : "Request Skill"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding: 20, fontFamily: "Arial" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px,1fr))",
    gap: 15,
  },
  card: {
    padding: 15,
    borderRadius: 12,
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  skillBox: { marginTop: 10 },
  skill: {
    background: "#e1ecf4",
    padding: "5px 10px",
    borderRadius: 20,
  },
  category: {
    background: "#d1f7c4",
    padding: "5px 10px",
    borderRadius: 20,
    marginLeft: 5,
  },
  button: {
    marginTop: 10,
    padding: 10,
    width: "100%",
    background: "blue",
    color: "white",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
};

export default BrowseSkills;