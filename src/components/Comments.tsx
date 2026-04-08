import { useEffect, useState } from "react";
import { getSupabase } from "../lib/supabase";

interface Comment {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export default function Comments({ postSlug }: { postSlug: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchComments();
  }, [postSlug]);

  async function fetchComments() {
    setLoading(true);
    const { data, error } = await getSupabase()
      .from("comments")
      .select("*")
      .eq("post_slug", postSlug)
      .order("created_at", { ascending: true });

    if (error) {
      setError("Could not load comments.");
    } else {
      setComments(data ?? []);
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !content.trim()) return;

    setSubmitting(true);
    setError(null);

    const { error } = await getSupabase().from("comments").insert({
      post_slug: postSlug,
      author_name: name.trim(),
      content: content.trim(),
    });

    if (error) {
      setError("Failed to post comment. Please try again.");
    } else {
      setContent("");
      await fetchComments();
    }
    setSubmitting(false);
  }

  return (
    <section style={{ marginTop: "3rem", borderTop: "1px solid #e5e7eb", paddingTop: "2rem" }}>
      <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>Comments</h2>

      {loading ? (
        <p>Loading comments...</p>
      ) : (
        <>
          {comments.length === 0 && <p style={{ color: "#6b7280" }}>No comments yet. Be the first!</p>}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "2rem" }}>
            {comments.map((comment) => (
              <div
                key={comment.id}
                style={{
                  padding: "1rem",
                  backgroundColor: "#f9fafb",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <strong>{comment.author_name}</strong>
                  <time style={{ color: "#6b7280", fontSize: "0.875rem" }}>
                    {new Date(comment.created_at).toLocaleDateString()}
                  </time>
                </div>
                <p style={{ margin: 0 }}>{comment.content}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "6px",
            border: "1px solid #d1d5db",
            fontSize: "1rem",
          }}
        />
        <textarea
          placeholder="Write a comment..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows={4}
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "6px",
            border: "1px solid #d1d5db",
            fontSize: "1rem",
            resize: "vertical",
          }}
        />
        {error && <p style={{ color: "#ef4444", margin: 0 }}>{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          style={{
            alignSelf: "flex-start",
            padding: "0.5rem 1.5rem",
            backgroundColor: "#2337ff",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "1rem",
            cursor: submitting ? "not-allowed" : "pointer",
            opacity: submitting ? 0.7 : 1,
          }}
        >
          {submitting ? "Posting..." : "Post Comment"}
        </button>
      </form>
    </section>
  );
}
