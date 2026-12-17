import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function MyRequests() {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("skill_requests")
      .select(`
        id,
        status,
        created_at,
        receiver_id,
        skill_id
      `)
      .eq("sender_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error);
      return;
    }

    const enriched = await Promise.all(
      (data || []).map(async (req) => {
        const { data: teacher } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", req.receiver_id)
          .maybeSingle();

        const { data: skill } = await supabase
          .from("skills")
          .select("skill_name")
          .eq("skill_id", req.skill_id)
          .maybeSingle();

        return {
          ...req,
          teacherName: teacher?.full_name || "Unknown",
          skillName: skill?.skill_name || "Unknown Skill",
        };
      })
    );

    setRequests(enriched);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>📨 My Requests</h2>

      {requests.length === 0 ? (
        <p>No requests sent yet</p>
      ) : (
        requests.map((req) => (
          <div
            key={req.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: 10,
              padding: 15,
              marginBottom: 10,
            }}
          >
            <p><b>Teacher:</b> {req.teacherName}</p>
            <p><b>Skill:</b> {req.skillName}</p>
            <p><b>Status:</b> {req.status}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default MyRequests;