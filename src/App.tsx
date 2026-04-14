import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Blog } from "./pages/Blog";

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Blog</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Blog />} />
      </Routes>
    </BrowserRouter>
  );
}