import React from "react";
import { Wallet } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Wallet as WalletIcon } from "lucide-react";

interface WalletPocketsProps {
  wallets?: Wallet[];
  totalBalance: number;
  onOpenTransfer?: () => void;
}

export default function WalletPockets({ totalBalance }: WalletPocketsProps) {
  return (
    <div className="bg-white rounded-3xl p-5 border border-[#E8E3D9] shadow-2xs space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
          Tổng số dư hiện có
        </span>
        <span className="w-7 h-7 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
          <WalletIcon className="w-4 h-4" />
        </span>
      </div>

      <div
        className={`text-2xl font-black tracking-tight ${
          totalBalance >= 0 ? "text-[#1C1917]" : "text-rose-600"
        }`}
      >
        {formatCurrency(totalBalance)}
      </div>

      <p className="text-[11px] text-[#78716C] pt-1 border-t border-[#F4F1EA]">
        Tự động cộng trừ dựa trên các khoản tiền vào và tiền ra bạn đã ghi.
      </p>
    </div>
  );
}
