import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Blog } from "./pages/Blog";
import { PostDetail } from "./pages/PostDetail";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="app-nav">
          <Link to="/">David Lee</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Blog />} />
          <Route path="/posts/:slug" element={<PostDetail />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
