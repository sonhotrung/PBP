"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LogIn,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  {
    href: "/dashboard",
    label: "Nhật ký",
    fullLabel: "Nhật ký thu chi",
  },
  {
    href: "/transactions",
    label: "Lịch sử",
    fullLabel: "Lịch sử thu chi",
  },
  {
    href: "/budgets",
    label: "Hạn mức",
    fullLabel: "Hạn mức chi tiêu",
  },
];

export default function FloatingNavbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowDropdown(false);
  }, [pathname]);

  // Ẩn thanh điều hướng khi chưa đăng nhập hoặc đang ở trang đăng nhập
  if (!user || pathname === "/login") {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8E3D9] bg-[#FAF7F2]">
      <div className="mx-auto flex w-full max-w-7xl min-h-20 sm:min-h-24 items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Logo lớn rõ nét bên trái */}
        <Link
          href="/dashboard"
          className="inline-flex min-w-0 items-center shrink-0 hover:opacity-90 transition-opacity py-1.5"
          aria-label="PBP Journal Trang chủ"
        >
          <img
            src="/logo/brand_logo.png"
            alt="PBP Journal"
            className="h-16 sm:h-20 w-auto max-w-[320px] object-contain"
          />
        </Link>

        {/* Thanh điều hướng trải đều toàn bộ phần giữa navbar */}
        <nav
          id="main-navigation"
          aria-label="Điều hướng chính"
          className={cn(
            "absolute inset-x-0 top-full max-h-[70dvh] overflow-auto border-b border-[#E8E3D9] bg-[#FAF7F2] px-4 md:static md:block md:flex-1 md:max-h-none md:overflow-visible md:border-0 md:bg-transparent md:px-0",
            mobileMenuOpen ? "block" : "hidden"
          )}
        >
          <ul className="flex w-full flex-col md:flex-row md:items-center md:justify-evenly">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              return (
                <li key={item.href} className="md:flex md:justify-center">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center border-b-2 py-2.5 md:px-4 lg:px-6 text-base lg:text-[17px] font-bold tracking-tight transition hover:border-[#15803D] hover:text-[#15803D] md:min-h-24 whitespace-nowrap",
                      isActive
                        ? "border-[#15803D] text-[#15803D]"
                        : "border-transparent text-[#1C1917]"
                    )}
                  >
                    {item.fullLabel}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Khu vực Tài khoản + Nút mở menu Mobile bên phải */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="relative" ref={dropdownRef}>
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-[#F4F1EA] border border-[#E8E3D9] text-xs font-bold text-[#1C1917] transition-colors"
                  title={user.name || user.email}
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-6 h-6 object-cover border border-[#E8E3D9]"
                    />
                  ) : (
                    <div className="w-6 h-6 bg-[#15803D] text-white flex items-center justify-center text-[10px]">
                      <UserIcon className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <span className="hidden sm:inline max-w-[130px] truncate text-xs">
                    {user.name || user.email.split("@")[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#78716C]" />
                </button>

                {/* Dropdown Menu Đăng xuất */}
                {showDropdown && (
                  <div className="absolute right-0 top-full mt-1.5 w-52 bg-white border border-[#E8E3D9] shadow-xl shadow-stone-900/10 p-1.5 z-50">
                    <div className="px-3 py-2 border-b border-[#F4F1EA]">
                      <p className="text-xs font-bold text-[#1C1917] truncate">{user.name}</p>
                      <p className="text-[11px] text-[#78716C] truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        logout();
                      }}
                      className="w-full mt-1 flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Đăng nhập</span>
              </Link>
            )}
          </div>

          {/* Nút Hamburger cho Mobile (<768px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="grid h-10 w-10 place-items-center border border-[#E8E3D9] bg-white text-[#1C1917] hover:border-[#15803D] hover:text-[#15803D] transition-colors md:hidden"
            aria-label={mobileMenuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={mobileMenuOpen}
            aria-controls="main-navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
