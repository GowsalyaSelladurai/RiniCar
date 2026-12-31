import React from "react";
import "@portals/admin/styles/matte-glass.css";

// Marks every Admin Portal route (login and dashboard) so admin-only styles can
// be scoped to it. "contents" keeps the wrapper out of the page layout.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div data-portal="admin" className="contents">
      {children}
    </div>
  );
}