import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchPosts } from "../lib/api";
import type { PostRead } from "../types/post";

export function Blog() {
  const [posts, setPosts] = useState<PostRead[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPosts()
      .then((data) => {
        if (!cancelled) setPosts(data);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load posts");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="blog">
      <h1>Posts</h1>
      {error !== null ? (
        <p className="blog-status blog-status--error">{error}</p>
      ) : posts === null ? (
        <p className="blog-status">Loading…</p>
      ) : posts.length === 0 ? (
        <p className="blog-status">No posts yet.</p>
      ) : (
        <ul>
          {posts.map((post) => (
            <li key={post.id}>
              <Link to={`/posts/${post.slug}`}>{post.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
