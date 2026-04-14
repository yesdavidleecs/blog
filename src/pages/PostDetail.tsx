import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchPostBySlug } from "../lib/api";
import type { PostRead } from "../types/post";

export function PostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<PostRead | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug === undefined) {
      setPost(null);
      return;
    }
    let cancelled = false;
    setError(null);
    setPost(undefined);
    fetchPostBySlug(slug)
      .then((data) => {
        if (!cancelled) setPost(data);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load post");
          setPost(undefined);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (slug === undefined) {
    return (
      <main className="blog">
        <p className="blog-status blog-status--error">Missing post slug.</p>
      </main>
    );
  }

  return (
    <main className="blog blog--post">
      {error !== null ? (
        <p className="blog-status blog-status--error">{error}</p>
      ) : post === undefined ? (
        <p className="blog-status">Loading…</p>
      ) : post === null ? (
        <p className="blog-status">Post not found.</p>
      ) : (
        <article className="post-article">
          <p className="post-back">
            <Link to="/">← All posts</Link>
          </p>
          <h1 className="post-title">{post.title}</h1>
          <div className="post-body">
            {post.content === null || post.content === "" ? (
              <p className="post-empty">No content.</p>
            ) : (
              post.content
            )}
          </div>
        </article>
      )}
    </main>
  );
}
