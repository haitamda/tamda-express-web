import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container" style={{ padding: "60px 20px", textAlign: "center" }}>
      <h1 className="page-title">404</h1>
      <p>Không tìm thấy trang / Page not found / Stránka nenalezena</p>
      <Link href="/" className="btn btn-primary">Tamda Express</Link>
    </div>
  );
}
