"use client";

import React, { useState, useEffect } from "react";
import { ArrowDownLeft, ArrowUpRight, Send } from "lucide-react";
import { Wallet, Category } from "@/types";
import { api } from "@/lib/api";

interface QuickExpenseBarProps {
  wallets: Wallet[];
  categories: Category[];
  onSuccess: (dateStr?: string) => void;
  onOpenFullModal: () => void;
}

export default function QuickExpenseBar({
  wallets,
  categories,
  onSuccess,
  onOpenFullModal,
}: QuickExpenseBarProps) {
  const [txType, setTxType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [selectedWalletId, setSelectedWalletId] = useState<string>(wallets[0]?.id || "");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (wallets.length > 0 && !wallets.some((w) => w.id === selectedWalletId)) {
      setSelectedWalletId(wallets[0].id);
    }
  }, [wallets, selectedWalletId]);

  const filteredCategories = categories.filter((c) => c.type === txType);
  const isIncome = txType === "INCOME";

  const handleTypeChange = (nextType: "EXPENSE" | "INCOME") => {
    setTxType(nextType);
    setSelectedCategoryId("");
    setErrorMsg(null);
  };

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const numAmount = parseFloat(amount.replace(/[^0-9]/g, ""));
    if (!numAmount || numAmount <= 0) {
      setErrorMsg("Vui lòng nhập số tiền hợp lệ lớn hơn 0");
      return;
    }

    const walletId = selectedWalletId || wallets[0]?.id;
    if (!walletId) {
      setErrorMsg("Chưa có ví nào để ghi nhận khoản này");
      return;
    }

    const nowIso = new Date().toISOString();

    try {
      setLoading(true);
      await api.createTransaction({
        amount: numAmount,
        type: txType,
        description: description.trim() || (isIncome ? "Khoản tiền vào" : "Khoản tiền ra"),
        date: nowIso,
        walletId,
        categoryId: selectedCategoryId || filteredCategories[0]?.id || undefined,
      });

      setAmount("");
      setDescription("");
      onSuccess(nowIso);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Không thể lưu khoản vừa nhập";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E8E3D9] shadow-2xs p-3.5 transition-all hover:border-[#D8D2C6] space-y-2.5">
      {/* Hàng chọn nhanh Tiền ra / Tiền vào */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5 bg-[#F4F1EA] p-1 rounded-xl border border-[#E8E3D9]">
          <button
            type="button"
            onClick={() => handleTypeChange("EXPENSE")}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              !isIncome
                ? "bg-rose-600 text-white shadow-2xs"
                : "text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Tiền ra</span>
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("INCOME")}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              isIncome
                ? "bg-[#15803D] text-white shadow-2xs"
                : "text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Tiền vào</span>
          </button>
        </div>

        {wallets.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#78716C] hidden sm:inline">Ví:</span>
            <select
              value={selectedWalletId}
              onChange={(e) => setSelectedWalletId(e.target.value)}
              className="text-xs px-2.5 py-1 rounded-xl bg-[#F7F5F0] border border-[#E8E3D9] text-[#44403C] font-semibold focus:outline-none focus:border-[#15803D]"
            >
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <form
        onSubmit={handleQuickSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 xl:flex xl:items-center gap-2.5"
      >
        {/* Ô nhập số tiền */}
        <div className="relative w-full xl:w-36 shrink-0">
          <input
            type="number"
            min="1"
            placeholder="Số tiền (VNĐ)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full text-xs font-bold px-3 py-2 rounded-xl bg-[#F7F5F0] border border-[#E8E3D9] text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 focus:border-[#15803D]"
            required
          />
        </div>

        {/* Chọn danh mục */}
        <div className="w-full xl:w-40 shrink-0 xl:order-3">
          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="w-full text-xs px-2.5 py-2 rounded-xl bg-[#F7F5F0] border border-[#E8E3D9] text-[#44403C] focus:outline-none focus:border-[#15803D] font-medium"
          >
            <option value="">-- Danh mục --</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Ô nhập ghi chú */}
        <div className="w-full sm:col-span-2 xl:flex-1 xl:order-2">
          <input
            type="text"
            placeholder={
              isIncome
                ? "Nhận từ nguồn nào? (Lương, Thưởng, Bán đồ...)"
                : "Chi cho việc gì? (Cà phê, Ăn trưa, Đổ xăng...)"
            }
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl bg-[#F7F5F0] border border-[#E8E3D9] text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 focus:border-[#15803D]"
          />
        </div>

        {/* Nút Lưu & Chi tiết */}
        <div className="flex items-center gap-2 w-full sm:col-span-2 xl:w-auto xl:order-4 shrink-0">
          <button
            type="submit"
            disabled={loading || !amount}
            className={`flex-1 xl:flex-none flex items-center justify-center gap-1.5 px-4 py-2 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all shadow-xs ${
              isIncome
                ? "bg-[#15803D] hover:bg-[#166534] shadow-emerald-800/15"
                : "bg-rose-600 hover:bg-rose-700 shadow-rose-800/15"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{loading ? "Đang lưu..." : isIncome ? "Ghi tiền vào" : "Ghi tiền ra"}</span>
          </button>

          <button
            type="button"
            onClick={onOpenFullModal}
            className="px-2.5 py-2 text-xs font-semibold text-[#78716C] hover:text-[#1C1917] hover:bg-[#F4F1EA] rounded-xl transition-colors whitespace-nowrap"
            title="Mở biểu mẫu đầy đủ (chọn ngày, chuyển ví...)"
          >
            Chi tiết...
          </button>
        </div>
      </form>

      {errorMsg && (
        <p className="text-xs text-rose-600 font-medium px-2">{errorMsg}</p>
      )}
    </div>
  );
}
