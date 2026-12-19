"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Button from "@/components/ui/Button";
import { Wallet, Category } from "@/types";
import { api } from "@/lib/api";

const schema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().min(1, "Số tiền phải lớn hơn 0"),
  description: z.string().optional(),
  date: z.string(),
  categoryId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface TransactionFormProps {
  wallets: Wallet[];
  categories: Category[];
  onSuccess: (dateStr?: string) => void;
}

export default function TransactionForm({
  wallets,
  categories,
  onSuccess,
}: TransactionFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "EXPENSE",
      amount: 50000,
      date: "",
      categoryId: "",
    },
  });

  React.useEffect(() => {
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    setValue("date", localDate);
  }, [setValue]);

  const selectedType = watch("type");

  React.useEffect(() => {
    setValue("categoryId", "");
  }, [selectedType, setValue]);

  const filteredCategories = categories.filter((c) => c.type === selectedType);

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);
      setError(null);

      const isoDate = data.date ? new Date(`${data.date}T12:00:00`).toISOString() : new Date().toISOString();
      const defaultWalletId =
        wallets.find((w) => w.type === "CASH")?.id || wallets[0]?.id || undefined;

      await api.createTransaction({
        amount: data.amount,
        type: data.type,
        description: data.description,
        date: isoDate,
        walletId: defaultWalletId,
        categoryId: data.categoryId || undefined,
      });

      onSuccess(isoDate);
    } catch (err: any) {
      setError(err.message || "Không thể lưu khoản vừa nhập, vui lòng thử lại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-medium border border-rose-100">
          {error}
        </div>
      )}

      {/* Chọn loại khoản tiền */}
      <div>
        <label className="text-xs font-semibold text-slate-600 block mb-1.5">
          Loại khoản tiền
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: "EXPENSE", label: "Tiền ra", color: "peer-checked:bg-rose-600" },
            { id: "INCOME", label: "Tiền vào", color: "peer-checked:bg-[#15803D]" },
          ].map((item) => (
            <label key={item.id} className="relative cursor-pointer">
              <input
                type="radio"
                value={item.id}
                {...register("type")}
                className="peer sr-only"
              />
              <div
                className={`py-2.5 text-center text-xs font-bold rounded-xl border border-slate-200 text-slate-600 peer-checked:text-white transition-all ${item.color} peer-checked:border-transparent`}
              >
                {item.label}
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Số tiền */}
      <div>
        <label className="text-xs font-semibold text-slate-600 block mb-1.5">
          Số tiền (VNĐ)
        </label>
        <input
          type="number"
          step="1000"
          {...register("amount", { valueAsNumber: true })}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 text-base"
          placeholder="50,000"
        />
        {errors.amount && (
          <span className="text-xs text-rose-500 mt-1 block">
            {errors.amount.message}
          </span>
        )}
      </div>

      {/* Ghi chú */}
      <div>
        <label className="text-xs font-semibold text-slate-600 block mb-1.5">
          Ghi chú
        </label>
        <input
          type="text"
          {...register("description")}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          placeholder={
            selectedType === "INCOME"
              ? "Ví dụ: Lương tháng, Thưởng dự án..."
              : "Ví dụ: Ăn trưa, Đổ xăng, Mua sắm..."
          }
        />
      </div>

      {/* Ngày thực hiện */}
      <div>
        <label className="text-xs font-semibold text-slate-600 block mb-1.5">
          Ngày thực hiện
        </label>
        <input
          type="date"
          {...register("date")}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />
      </div>

      {/* Chọn Danh mục */}
      <div>
        <label className="text-xs font-semibold text-slate-600 block mb-1.5">
          Danh mục {selectedType === "INCOME" ? "tiền vào" : "tiền ra"}
        </label>
        <select
          {...register("categoryId")}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
        >
          <option value="">-- Chọn danh mục --</option>
          {filteredCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-2">
        <Button type="submit" disabled={loading} className="w-full py-2.5 font-semibold">
          {loading
            ? "Đang lưu..."
            : selectedType === "INCOME"
            ? "Lưu khoản tiền vào"
            : "Lưu khoản tiền ra"}
        </Button>
      </div>
    </form>
  );
}
