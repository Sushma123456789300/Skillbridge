import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function TeacherRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);

    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) {
      setLoading(false);
      return;
    }

    console.log("CURRENT TEACHER ID:", user.id);

    const { data, error } = await supabase
      .from("skill_requests")
      .select("*")
      .eq("receiver_id", user.id)
      .order("created_at", { ascending: false });

    console.log("TEACHER REQUESTS:", data);

    if (error) {
      console.log("FETCH ERROR:", error);
      setLoading(false);
      return;
    }

    const enriched = await Promise.all(
      (data || []).map(async (req) => {
        const { data: sender } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", req.sender_id)
          .maybeSingle();

        const { data: skill } = await supabase
          .from("skills")
          .select("skill_name")
          .eq("id", req.skill_id)
          .maybeSingle();

        return {
          ...req,
          learnerName: sender?.full_name || "Unknown User",
          skillName: skill?.skill_name || "Unknown Skill",
        };
      })
    );

    setRequests(enriched);
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    const { error } = await supabase
      .from("skill_requests")
      .update({ status })
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    alert(`Request ${status}`);
    fetchRequests();
  };

  if (loading) {
    return <p style={{ padding: 20 }}>Loading...</p>;
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>📩 Teacher Requests</h2>

      {requests.length === 0 ? (
        <p>No requests found</p>
      ) : (
        requests.map((req) => (
          <div
            key={req.id}
            style={{
              padding: 15,
              marginBottom: 10,
              border: "1px solid #ddd",
              borderRadius: 10,
            }}
          >
            <p>
              <b>Learner:</b> {req.learnerName}
            </p>

            <p>
              <b>Skill:</b> {req.skillName}
            </p>

            <p>
              <b>Status:</b> {req.status}
            </p>

            {req.status === "pending" && (
              <div style={{ marginTop: 10 }}>
                <button
                  onClick={() => updateStatus(req.id, "accepted")}
                  style={{
                    marginRight: 10,
                    padding: 8,
                    background: "green",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  Accept
                </button>

                <button
                  onClick={() => updateStatus(req.id, "rejected")}
                  style={{
                    padding: 8,
                    background: "red",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default TeacherRequests;