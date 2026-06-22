"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface NavBarProps {
  userName: string;
  userRole: string;
}

export default function NavBar({ userName, userRole }: NavBarProps) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <nav className="bg-slate-900 text-white h-14 flex items-center px-6 gap-6 sticky top-0 z-50 shadow-md">
      <Link href="/projects" className="flex items-center gap-2 font-bold text-lg">
        <div className="w-7 h-7 bg-orange-500 rounded-md flex items-center justify-center text-sm font-bold">D</div>
        DarbyBuild
      </Link>
      <div className="flex-1" />
      <span className="text-slate-400 text-sm">{userName}</span>
      <span className="bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded-full">{userRole}</span>
      <button onClick={logout} className="text-slate-400 hover:text-white text-sm transition">Sign out</button>
    </nav>
  );
}
