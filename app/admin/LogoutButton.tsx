"use client";

export default function LogoutButton() {
  return (
    <button
      className="px-3 py-2 rounded-full hover:bg-white/10 text-[15px]"
      onClick={async () => {
        await fetch("/api/admin/login", { method: "DELETE" });
        window.location.href = "/admin/login";
      }}
    >
      Déconnexion
    </button>
  );
}
