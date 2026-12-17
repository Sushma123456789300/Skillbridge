import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [trustScore, setTrustScore] = useState(0);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data: teacherData } = await supabase
      .from("users")
      .select("trust_score")
      .eq("id", user.id)
      .single();

    setTrustScore(teacherData?.trust_score || 0);

    const { data, error } = await supabase
      .from("reviews")
      .select(`
        review_id,
        teacher_id,
        rating,
        feedback,
        created_at
      `)
      .eq("teacher_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      alert(error.message);
      return;
    }

    setReviews(data || []);
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>⭐ My Reviews</h1>

      <div style={styles.trustCard}>
        <h2>Trust Score</h2>
        <div style={styles.score}>
          {Number(trustScore).toFixed(1)} / 5
        </div>
        <p style={styles.subtitle}>Based on learner feedback</p>
      </div>

      {reviews.length === 0 ? (
        <div style={styles.empty}>No reviews received yet</div>
      ) : (
        <div style={styles.grid}>
          {reviews.map((review) => (
            <div key={review.review_id} style={styles.card}>
              <div style={styles.stars}>
                {"⭐".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </div>

              <p style={styles.feedback}>{review.feedback}</p>

              <p style={styles.date}>
                {new Date(review.created_at).toLocaleString()}
              </p>
            </div>
          ))}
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
  trustCard: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
    marginBottom: "20px",
    textAlign: "center",
  },
  score: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#4facfe",
    margin: "10px 0",
  },
  subtitle: { fontSize: "12px", color: "gray" },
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
  stars: {
    fontSize: "16px",
    marginBottom: "10px",
    color: "#fbbf24",
  },
  feedback: { fontSize: "14px", marginBottom: "10px", color: "#333" },
  date: { fontSize: "12px", color: "gray" },
  empty: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
  },
};

export default MyReviews;