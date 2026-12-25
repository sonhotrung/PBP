"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PhilosophyItem {
  id: number;
  title: string;
  description: string;
  image: string;
  tag: string;
}

export const philosophies: PhilosophyItem[] = [
  {
    id: 1,
    title: "Tiền là công cụ, đừng để thành ông chủ",
    description:
      "Tiền phục vụ mục tiêu và cuộc sống của bạn, không phải thước đo giá trị con người hay lý do để đánh đổi sức khỏe, nhân cách.",
    image: "/img/1.jpg",
    tag: "Tư duy cốt lõi",
  },
  {
    id: 2,
    title: "Chi tiêu ít hơn số tiền kiếm ra",
    description:
      "Nền tảng của sự ổn định tài chính là giữ chi tiêu nằm trong khả năng thu nhập thực tế và tránh vay mượn cho nhu cầu nhất thời.",
    image: "/img/2.png",
    tag: "Quy tắc vàng",
  },
  {
    id: 3,
    title: "Ưu tiên nhu cầu thiết yếu trước sở thích",
    description:
      "Tránh mua sắm tùy hứng hay chạy theo trào lưu khi chưa đáp ứng đủ các nhu cầu cơ bản của bản thân và gia đình.",
    image: "/img/3.jpg",
    tag: "Quản lý ngân sách",
  },
  {
    id: 4,
    title: "Luôn có quỹ dự phòng khẩn cấp",
    description:
      "Dành một phần thu nhập cho các tình huống bất ngờ như ốm đau, sửa chữa hay biến cố để không bao giờ rơi vào thế bị động.",
    image: "/img/4.jpg",
    tag: "An toàn tài chính",
  },
  {
    id: 5,
    title: "Tiết kiệm sớm và giữ kỷ luật",
    description:
      "Tích lũy đều đặn từ những khoản nhỏ nhất giúp tạo nền tảng vững chắc cho mục tiêu dài hạn và giảm bớt áp lực tài chính về sau.",
    image: "/img/5.jpg",
    tag: "Tích lũy dài hạn",
  },
  {
    id: 6,
    title: "Đầu tư vào bản thân và tri thức",
    description:
      "Dành nguồn lực cho giáo dục, trau dồi kỹ năng chuyên môn và chăm sóc sức khỏe luôn mang lại giá trị sinh lời bền vững nhất.",
    image: "/img/6.jpg",
    tag: "Đầu tư giá trị",
  },
  {
    id: 7,
    title: "Không tiết kiệm cực đoan làm hại sức khỏe",
    description:
      "Cắt giảm chi tiêu hợp lý và thông minh; tránh bỏ bữa hoặc chọn sản phẩm kém chất lượng chỉ vì ham rẻ nhất thời.",
    image: "/img/7.jpg",
    tag: "Sức khỏe là vốn",
  },
  {
    id: 8,
    title: "Ghi chép và rà soát thu chi đều đặn",
    description:
      "Theo dõi dòng tiền thường nhật giúp bạn nhận diện chính xác các khoản lãng phí và kịp thời điều chỉnh thói quen tiêu dùng.",
    image: "/img/8.jpg",
    tag: "Kỷ luật chi tiêu",
  },
  {
    id: 9,
    title: "Sòng phẳng và thận trọng trong các mối quan hệ",
    description:
      "Rạch ròi và minh bạch chuyện tiền bạc giúp giữ gìn tình cảm bền lâu, đồng thời tránh sự phụ thuộc tài chính thiếu lành mạnh.",
    image: "/img/9.jpg",
    tag: "Minh bạch tài chính",
  },
  {
    id: 10,
    title: "Biết chia sẻ trong khả năng",
    description:
      "Sử dụng một phần tài chính để giúp đỡ người khó khăn hoặc đóng góp tích cực tạo ra ý nghĩa xã hội mà không ảnh hưởng sự ổn định của mình.",
    image: "/img/10.jpg",
    tag: "Giá trị nhân văn",
  },
];

const SLIDE_DURATION_MS = 5000;

export default function PhilosophyHero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % philosophies.length);
    }, SLIDE_DURATION_MS);

    return () => clearTimeout(timer);
  }, [currentIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % philosophies.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + philosophies.length) % philosophies.length);
  };

  return (
    <section
      aria-label="Triết lý sử dụng tiền"
      className="relative w-full h-[calc(100dvh-65px)] min-h-[520px] overflow-hidden bg-[#0F172A] text-[#FAFAFA] border-b border-[#E8E3D9] select-none"
    >
      <style>{`
        .pbp-hero-slide {
          position: absolute;
          inset: 0;
          opacity: 0;
          pointer-events: none;
          z-index: 1;
          transition: opacity 1.4s ease-in-out;
        }
        .pbp-hero-slide.is-active {
          opacity: 1;
          pointer-events: auto;
          z-index: 10;
        }
        .pbp-hero-img {
          position: absolute;
          inset: -12px;
          width: calc(100% + 24px);
          height: calc(100% + 24px);
          object-fit: cover;
          filter: brightness(0.55) blur(3px);
          transform: scale(1.08);
          transition: transform 10s linear;
        }
        .pbp-hero-slide.is-active .pbp-hero-img {
          transform: scale(1.02);
        }
        .pbp-hero-caption {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.9s ease 0.35s, transform 0.9s ease 0.35s;
        }
        .pbp-hero-slide.is-active .pbp-hero-caption {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>

      {philosophies.map((item, idx) => {
        const isActive = idx === currentIndex;
        const hasError = !!failedImages[item.id];

        return (
          <div
            key={item.id}
            aria-hidden={!isActive}
            className={`pbp-hero-slide ${isActive ? "is-active" : ""}`}
          >
            {!hasError ? (
              <img
                src={item.image}
                alt={item.title}
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                }
                className="pbp-hero-img"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#0D281C] via-[#143B29] to-[#0F172A]" />
            )}

            {/* Lớp phủ tối giúp chữ trắng giữa màn hình luôn nổi bật */}
            <div className="absolute inset-0 bg-black/30 pointer-events-none" />

            {/* Nội dung chữ căn giữa màn hình như Info Shield */}
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-16 sm:px-24 pbp-hero-caption pointer-events-none">
              <div className="pointer-events-auto flex flex-col items-center max-w-4xl mx-auto">
                <span
                  className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.2em] text-[#4ADE80] mb-4 pb-2 border-b-2 border-[#15803D]"
                  style={{ textShadow: "0 2px 12px rgba(0,0,0,0.85)" }}
                >
                  Triết lý #{item.id} · {item.tag}
                </span>

                <h2
                  className="font-extrabold uppercase tracking-tight leading-snug text-[#FAFAFA] mb-4"
                  style={{
                    fontSize: "clamp(22px, 3.4vw, 44px)",
                    textShadow: "0 5px 22px rgba(0,0,0,0.9)",
                  }}
                >
                  &ldquo;{item.title}&rdquo;
                </h2>

                <p
                  className="text-[#FAFAFA]/95 max-w-[740px] mx-auto font-normal leading-relaxed"
                  style={{
                    fontSize: "clamp(15px, 1.8vw, 20px)",
                    textShadow: "0 3px 10px rgba(0,0,0,0.9)",
                  }}
                >
                  {item.description}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {/* 2 nút chuyển trái / phải giống Info Shield */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Triết lý trước"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-40 w-11 h-11 grid place-items-center cursor-pointer border border-white/55 bg-[#0F172A]/45 hover:bg-[#15803D] hover:border-[#15803D] text-white transition"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Triết lý tiếp theo"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-40 w-11 h-11 grid place-items-center cursor-pointer border border-white/55 bg-[#0F172A]/45 hover:bg-[#15803D] hover:border-[#15803D] text-white transition"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </section>
  );
}
