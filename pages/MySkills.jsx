import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

function MySkills() {
  const [skillName, setSkillName] = useState("");
  const [category, setCategory] = useState("");
  const [mySkills, setMySkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    // Find matching user in users table
    const { data: dbUser, error: dbUserError } = await supabase
      .from("users")
      .select("id")
      .eq("email", user.email)
      .single();

    if (dbUserError || !dbUser) {
      console.error(dbUserError);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("user_skills")
      .select(`
        skills (
          skill_name,
          category
        )
      `)
      .eq("user_id", dbUser.id);

    if (!error) {
      setMySkills(data || []);
    }

    setLoading(false);
  };

  const addSkill = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return alert("Please login first");

    if (!skillName || !category) {
      return alert("Please fill all fields");
    }

    setAdding(true);

    // 1. Find matching user in users table (do this FIRST)
    const { data: dbUser, error: dbUserError } = await supabase
      .from("users")
      .select("id")
      .eq("email", user.email)
      .single();

    if (dbUserError || !dbUser) {
      setAdding(false);
      return alert("User not found in users table");
    }

    // 2. Insert into skills table
    const { data: skillData, error: skillError } = await supabase
      .from("skills")
      .insert([
        {
          skill_name: skillName,
          category: category,
        },
      ])
      .select()
      .single();

    if (skillError) {
      setAdding(false);
      return alert(skillError.message);
    }

    const skillId = skillData.id || skillData.skill_id;

    // 3. Link user with skill using the INTERNAL dbUser.id (not auth user.id)
    const { error: userSkillError } = await supabase
      .from("user_skills")
      .insert([
        {
          user_id: dbUser.id,
          skill_id: skillId,
        },
      ]);

    setAdding(false);

    if (userSkillError) {
      return alert(userSkillError.message);
    }

    setSkillName("");
    setCategory("");

    fetchSkills();
  };

  return (
    <div className="page">
      <div className="container">

        {/* HEADER */}
        <div className="header">
          <h1>🎯 My Skills Dashboard</h1>
          <p>Manage what you know and want to share</p>
        </div>

        {/* FORM */}
        <div className="card glass">
          <h2>Add New Skill</h2>

          <input
            placeholder="Skill Name (e.g. Java, React)"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
          />

          <input
            placeholder="Category (e.g. Backend, Frontend)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />

          <button onClick={addSkill} disabled={adding}>
            {adding ? "Adding..." : "+ Add Skill"}
          </button>
        </div>

        {/* SKILLS */}
        <div className="section">
          <h2>Your Skills</h2>

          {loading ? (
            <div className="loader">Loading skills...</div>
          ) : mySkills.length === 0 ? (
            <div className="empty">
              <h3>No skills yet 😕</h3>
              <p>Add your first skill to start matching</p>
            </div>
          ) : (
            <div className="grid">
              {mySkills.map((item, index) => (
                <div key={index} className="skillCard">
                  <h3>{item.skills?.skill_name}</h3>

                  <div className="badges">
                    <span className="category">
                      {item.skills?.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* STYLES */}
      <style>{`
        .page {
          min-height: 100vh;
          background: linear-gradient(135deg, #e9f0ff, #f7f9ff);
          display: flex;
          justify-content: center;
          font-family: Arial;
        }

        .container {
          width: 100%;
          max-width: 1100px;
          padding: 30px;
        }

        .header {
          text-align: center;
          margin-bottom: 30px;
        }

        .header h1 {
          margin-bottom: 5px;
        }

        .header p {
          color: gray;
        }

        .card {
          background: white;
          padding: 20px;
          border-radius: 16px;
          max-width: 500px;
          margin: auto;
        }

        .glass {
          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(10px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.08);
        }

        input {
          width: 100%;
          padding: 12px;
          margin-top: 10px;
          border-radius: 10px;
          border: 1px solid #ddd;
          outline: none;
        }

        button {
          width: 100%;
          margin-top: 15px;
          padding: 12px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(135deg, #4facfe, #00f2fe);
          color: white;
          font-weight: bold;
          cursor: pointer;
        }

        button:hover {
          transform: scale(1.03);
        }

        button:disabled {
          opacity: 0.6;
        }

        .section {
          margin-top: 40px;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 15px;
        }

        .skillCard {
          background: white;
          padding: 15px;
          border-radius: 14px;
          box-shadow: 0 6px 18px rgba(0,0,0,0.08);
        }

        .badges {
          margin-top: 10px;
        }

        .category {
          background: #e8f0fe;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 12px;
        }

        .empty {
          text-align: center;
          padding: 30px;
          background: white;
          border-radius: 12px;
        }

        .loader {
          text-align: center;
          padding: 20px;
          color: gray;
        }
      `}</style>
    </div>
  );
}

export default MySkills;