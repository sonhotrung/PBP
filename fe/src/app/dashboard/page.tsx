"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { toLocalDateKey } from "@/lib/utils";
import {
  Wallet,
  MonthlyStats,
  CategoryStat,
  SpendingForecast,
  BudgetStatus,
  Transaction,
  Category,
} from "@/types";
import DailyInsightCard from "@/components/journal/DailyInsightCard";
import QuickExpenseBar from "@/components/journal/QuickExpenseBar";
import DailyTimeline from "@/components/journal/DailyTimeline";
import WalletPockets from "@/components/journal/WalletPockets";
import BudgetHealthList from "@/components/journal/BudgetHealthList";
import PhilosophyHero from "@/components/journal/PhilosophyHero";
import ExpenseByCategoryChart from "@/components/dashboard/ExpenseByCategoryChart";
import MonthlyStatsCards from "@/components/dashboard/MonthlyStatsCards";
import TransferModal from "@/components/journal/TransferModal";
import Modal from "@/components/ui/Modal";
import TransactionForm from "@/components/transactions/TransactionForm";
import Spinner from "@/components/ui/Spinner";
import {
  Download,
  PlusCircle,
  RefreshCw,
  Calendar,
  BookOpen,
  PieChart as PieChartIcon,
} from "lucide-react";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats | null>(null);
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [forecast, setForecast] = useState<SpendingForecast | null>(null);
  const [budgetStatus, setBudgetStatus] = useState<BudgetStatus[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedMonth, setSelectedMonth] = useState<number>(12);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [todaySpent, setTodaySpent] = useState<number>(0);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        walletsRes,
        totalRes,
        statsRes,
        catStatsRes,
        forecastRes,
        budgetsRes,
        txsRes,
        catsRes,
      ] = await Promise.all([
        api.getWallets().catch(() => []),
        api.getTotalBalance().catch(() => ({ total: 0 })),
        api.getMonthlyStats(selectedMonth, selectedYear).catch(() => null),
        api.getByCategory(selectedMonth, selectedYear).catch(() => []),
        api.getSpendingForecast(selectedMonth, selectedYear).catch(() => null),
        api.getBudgetStatus(selectedMonth, selectedYear).catch(() => []),
        api.getTransactions({ month: selectedMonth, year: selectedYear }).catch(() => []),
        api.getCategories().catch(() => []),
      ]);

      setWallets(walletsRes);
      setTotalBalance(totalRes.total);
      setMonthlyStats(statsRes);
      setCategoryStats(catStatsRes);
      setForecast(forecastRes);
      setBudgetStatus(budgetsRes);
      setTransactions(txsRes);
      setCategories(catsRes);

      // Tính chi tiêu hôm nay theo ngày local an toàn trong client effect
      const todayKey = toLocalDateKey(new Date());
      const spent = txsRes
        .filter((t: Transaction) => t.type === "EXPENSE" && toLocalDateKey(t.date) === todayKey)
        .reduce((sum: number, t: Transaction) => sum + t.amount, 0);
      setTodaySpent(spent);
    } catch (err: any) {
      setError(err.message || "Không thể tải dữ liệu từ máy chủ API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedMonth, selectedYear]);

  const handleTransactionSaved = (dateStr?: string) => {
    if (dateStr) {
      const d = new Date(dateStr);
      const savedMonth = d.getMonth() + 1;
      const savedYear = d.getFullYear();
      if (savedMonth !== selectedMonth || savedYear !== selectedYear) {
        setSelectedMonth(savedMonth);
        setSelectedYear(savedYear);
        return;
      }
    }
    loadData();
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa giao dịch này?")) return;
    try {
      await api.deleteTransaction(id);
      loadData();
    } catch (err: any) {
      alert(err.message || "Lỗi khi xóa");
    }
  };

  return (
    <div className="w-full pb-16">
      {/* 1. HERO FULL-WIDTH NGAY DƯỚI NAVBAR */}
      <PhilosophyHero />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* 2. THANH TIÊU ĐỀ & ĐIỀU KHIỂN THÁNG */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <BookOpen className="w-4 h-4 text-slate-500" />
              <span>Ghi chép tài chính hằng ngày</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Thu chi &amp; Số dư
            </h1>
          </div>

          {/* Thanh chọn tháng & Nút chức năng */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Month Selector */}
            <div className="flex items-center p-1 bg-white border border-[#E8E3D9] shadow-2xs">
              {[10, 11, 12].map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMonth(m)}
                  className={`px-3 py-1.5 text-xs font-bold transition-all ${
                    selectedMonth === m
                      ? "bg-[#15803D] text-white shadow-xs"
                      : "text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  Tháng {m}
                </button>
              ))}
            </div>

            <button
              onClick={loadData}
              className="p-2 bg-white border border-[#E8E3D9] text-[#78716C] hover:text-[#1C1917] hover:bg-[#F4F1EA] shadow-2xs transition-colors"
              title="Làm mới dữ liệu"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={() => api.exportCSV(selectedMonth, selectedYear)}
              className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E8E3D9] text-[#44403C] hover:bg-[#F4F1EA] hover:text-[#1C1917] text-xs font-bold shadow-2xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Xuất CSV</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold shadow-xs shadow-emerald-800/15 transition-all"
            >
              <PlusCircle className="w-4 h-4 text-emerald-200" />
              <span>Ghi thu / chi</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-28">
            <Spinner className="w-8 h-8" />
            <p className="text-center text-xs text-[#78716C] mt-2">
              Đang tải dữ liệu thu chi...
            </p>
          </div>
        ) : error ? (
          <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            <p className="font-bold mb-1">Không thể kết nối đến máy chủ:</p>
            <p className="text-xs text-rose-600 mb-2">{error}</p>
            <p className="text-xs text-rose-500">
              Vui lòng thử làm mới lại trang sau giây lát.
            </p>
          </div>
        ) : (
          <>
            {/* 3. 4 THẺ CON SỐ CỐT LÕI TRÊN 1 HÀNG */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 bg-white border border-[#E8E3D9] shadow-2xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                  Tổng số dư hiện có
                </span>
                <div
                  className={`text-xl font-black tracking-tight mt-1 ${
                    totalBalance >= 0 ? "text-[#1C1917]" : "text-rose-600"
                  }`}
                >
                  {totalBalance.toLocaleString("vi-VN")} ₫
                </div>
              </div>

              <div className="p-4 bg-white border border-[#E8E3D9] shadow-2xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                  Tiền vào tháng {selectedMonth}
                </span>
                <div className="text-xl font-black text-[#15803D] tracking-tight mt-1">
                  +{(monthlyStats?.totalIncome || 0).toLocaleString("vi-VN")} ₫
                </div>
              </div>

              <div className="p-4 bg-white border border-[#E8E3D9] shadow-2xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                  Tiền ra tháng {selectedMonth}
                </span>
                <div className="text-xl font-black text-rose-600 tracking-tight mt-1">
                  -{(monthlyStats?.totalExpense || 0).toLocaleString("vi-VN")} ₫
                </div>
              </div>

              <div className="p-4 bg-white border border-[#E8E3D9] shadow-2xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                  Còn lại trong tháng
                </span>
                <div
                  className={`text-xl font-black tracking-tight mt-1 ${
                    (monthlyStats?.netBalance || 0) >= 0 ? "text-[#1C1917]" : "text-rose-600"
                  }`}
                >
                  {(monthlyStats?.netBalance || 0) >= 0 ? "+" : ""}
                  {(monthlyStats?.netBalance || 0).toLocaleString("vi-VN")} ₫
                </div>
              </div>
            </div>

            {/* 4. BỐ CỤC 2 CỘT CHÍNH */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* CỘT TRÁI (65% = 8 cols): GHI NHANH -> TÌNH HÌNH HÔM NAY -> LỊCH SỬ */}
              <div className="lg:col-span-8 space-y-5">
                {/* Thanh nhập nhanh Tiền vào / Tiền ra ngay đầu cột thao tác */}
                <QuickExpenseBar
                  wallets={wallets}
                  categories={categories}
                  onSuccess={handleTransactionSaved}
                  onOpenFullModal={() => setIsAddModalOpen(true)}
                />

                {/* Thẻ nhận định thông minh hôm nay */}
                <DailyInsightCard
                  forecast={forecast}
                  budgetStatus={budgetStatus}
                  todaySpent={todaySpent}
                />

                {/* Dòng thời gian Timeline theo từng ngày */}
                <div className="pt-1">
                  <DailyTimeline
                    transactions={transactions}
                    onDeleteTransaction={handleDeleteTransaction}
                  />
                </div>
              </div>

              {/* CỘT PHẢI (35% = 4 cols): HẠN MỨC -> CƠ CẤU CHI TIÊU */}
              <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-5 items-start">
                {/* Hạn mức ngân sách */}
                <BudgetHealthList
                  budgets={budgetStatus}
                  month={selectedMonth}
                  year={selectedYear}
                />

                {/* Cơ cấu chi tiêu theo nhóm */}
                <div
                  className={`bg-white p-5 border border-[#E8E3D9] shadow-2xs ${
                    budgetStatus.length === 0 ? "md:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-6 h-6 bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
                      <PieChartIcon className="w-3.5 h-3.5" />
                    </span>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                      Cơ cấu chi tiêu
                    </h3>
                  </div>
                  <ExpenseByCategoryChart data={categoryStats} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal Thêm Giao Dịch Đầy Đủ */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Ghi khoản tiền vào / tiền ra"
      >
        <TransactionForm
          wallets={wallets}
          categories={categories}
          onSuccess={(dateStr) => {
            setIsAddModalOpen(false);
            handleTransactionSaved(dateStr);
          }}
        />
      </Modal>

      {/* Modal Chuyển Tiền Giữa Các Ví */}
      <Modal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        title="Chuyển tiền giữa các ví"
      >
        <TransferModal
          wallets={wallets}
          onSuccess={(dateStr) => {
            setIsTransferModalOpen(false);
            handleTransactionSaved(dateStr);
          }}
        />
      </Modal>
    </div>
  );
}
