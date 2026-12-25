"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  ReceiptText,
  Target,
  LogIn,
  LogOut,
  User as UserIcon,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  {
    href: "/dashboard",
    label: "Nhật ký",
    fullLabel: "Nhật ký thu chi",
    icon: BookOpenText,
  },
  {
    href: "/transactions",
    label: "Lịch sử",
    fullLabel: "Lịch sử thu chi",
    icon: ReceiptText,
  },
  {
    href: "/budgets",
    label: "Hạn mức",
    fullLabel: "Hạn mức chi tiêu",
    icon: Target,
  },
];

export default function FloatingNavbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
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

  // Ẩn thanh điều hướng khi chưa đăng nhập hoặc đang ở trang đăng nhập
  if (!user || pathname === "/login") {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-[#E8E3D9] shadow-2xs">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Logo bên trái */}
        <Link
          href="/dashboard"
          className="flex items-center shrink-0 hover:opacity-90 transition-opacity py-1"
        >
          <img
            src="/logo/brand_logo.png"
            alt="PBP Journal"
            className="h-11 sm:h-14 w-auto object-contain"
          />
        </Link>

        {/* Thanh điều hướng ở giữa (Tablet & Desktop) */}
        <nav className="hidden sm:flex items-center gap-1 h-full">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 md:px-4 py-2 text-xs font-bold transition-all whitespace-nowrap border-b-2",
                  isActive
                    ? "bg-[#DCFCE7]/50 text-[#15803D] border-[#15803D]"
                    : "text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF7F2] border-transparent"
                )}
              >
                <Icon
                  className={cn(
                    "w-3.5 h-3.5 shrink-0",
                    isActive ? "text-[#15803D]" : "text-[#78716C]"
                  )}
                />
                <span className="hidden md:inline">{item.fullLabel}</span>
                <span className="inline md:hidden">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Khu vực Tài khoản bên phải */}
        <div className="relative shrink-0" ref={dropdownRef}>
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 px-2.5 py-1.5 bg-[#FAF7F2] hover:bg-[#F4F1EA] border border-[#E8E3D9] text-xs font-bold text-[#1C1917] transition-all"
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
                <span className="hidden xs:inline sm:inline max-w-[110px] md:max-w-[140px] truncate text-xs">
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
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap",
                pathname === "/login"
                  ? "bg-[#15803D] text-white"
                  : "bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] border border-[#86EFAC]"
              )}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Đăng nhập</span>
            </Link>
          )}
        </div>
      </div>

      {/* Thanh điều hướng phụ toàn chiều rộng trên Mobile (<640px) */}
      <nav className="grid grid-cols-3 border-t border-[#F4F1EA] bg-white sm:hidden">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-all border-b-2",
                isActive
                  ? "bg-[#DCFCE7]/40 text-[#15803D] border-[#15803D]"
                  : "text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF7F2] border-transparent"
              )}
            >
              <Icon
                className={cn(
                  "w-3.5 h-3.5 shrink-0",
                  isActive ? "text-[#15803D]" : "text-[#78716C]"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
