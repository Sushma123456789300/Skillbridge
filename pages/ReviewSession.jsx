import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function ReviewSession() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");

  const submitReview = async () => {
    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first");
      return;
    }

    // Get session details
    const { data: sessionData, error: sessionError } = await supabase
      .from("sessions")
      .select("*")
      .eq("session_id", sessionId)
      .single();

    if (sessionError) {
      alert(sessionError.message);
      return;
    }

    // Insert review
    const { error: reviewError } = await supabase
      .from("reviews")
      .insert([
        {
          session_id: sessionId,
          teacher_id: sessionData.teacher_id,
          learner_id: user.id,
          rating,
          feedback,
        },
      ]);

    if (reviewError) {
      alert(reviewError.message);
      return;
    }

    // Calculate new trust score
    const { data: reviewsData, error: reviewsError } = await supabase
      .from("reviews")
      .select("rating")
      .eq("teacher_id", sessionData.teacher_id);

    if (reviewsError) {
      alert(reviewsError.message);
      return;
    }

    const totalRatings = reviewsData.reduce(
      (sum, review) => sum + review.rating,
      0
    );

    const trustScore = totalRatings / reviewsData.length;

    // Update teacher trust score
    await supabase
      .from("users")
      .update({
        trust_score: trustScore,
      })
      .eq("id", sessionData.teacher_id);

    alert("Review Submitted Successfully!");

    navigate("/dashboard");
  };

  return (
    <div>
      <h1>Review Session</h1>

      <label>Rating</label>

      <br />

      <select
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
      >
        <option value={1}>1 Star</option>
        <option value={2}>2 Stars</option>
        <option value={3}>3 Stars</option>
        <option value={4}>4 Stars</option>
        <option value={5}>5 Stars</option>
      </select>

      <br />
      <br />

      <textarea
        placeholder="Write your feedback"
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
      />

      <br />
      <br />

      <button onClick={submitReview}>
        Submit Review
      </button>
    </div>
  );
}

export default ReviewSession;