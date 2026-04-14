import type { Post } from "../types/post";
const posts: Post[] = [
  { id: "1", title: "Hello", excerpt: "First post placeholder." },
];
export function Blog() {
  return (
    <main>
      <h1>Blog</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <strong>{post.title}</strong> — {post.excerpt}
          </li>
        ))}
      </ul>
    </main>
  );
}