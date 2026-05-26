import { useParams, Navigate } from "react-router-dom";
import DocsLayout from "./DocsLayout";
import { findArticle } from "./articles";

export default function DocsArticle() {
  const { slug } = useParams();
  const a = findArticle(slug);
  if (!a) return <Navigate to="/docs" replace />;
  const Comp = a.component;
  return (
    <DocsLayout articleSlug={slug}>
      <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-white" style={{ fontFamily: "Outfit" }}>{a.title}</h1>
      <Comp />
    </DocsLayout>
  );
}
