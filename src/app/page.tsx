"use client";

import { useState } from "react";
import quizzesJson from "../quizzes.json"; // đổi tên khi import

// 1️⃣ Định nghĩa kiểu dữ liệu
interface Quiz {
  question: string;
  options: string[];
  answer: string;
}

// Kiểu cho tất cả các bộ đề
interface QuizSets {
  [key: string]: Quiz[];
}

// Ép kiểu JSON import vào
const quizzes: QuizSets = quizzesJson;

export default function Home() {
  const [selectedSet, setSelectedSet] = useState<keyof QuizSets | null>(null);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [reviewWrong, setReviewWrong] = useState(false);
  const [currentWrongIdx, setCurrentWrongIdx] = useState(0);

  if (!selectedSet) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-blue-100 p-5">
        <h1 className="text-3xl font-bold text-center mb-5 text-gray-900">
          Quiz React đơn giản 🎯
        </h1>
        <div className="flex gap-4">
          {(Object.keys(quizzes) as string[]).map((set) => (
            <button
              key={set}
              className="px-4 py-2 bg-white rounded-lg shadow hover:bg-gray-200 text-gray-900"
              onClick={() => setSelectedSet(set as keyof QuizSets)}
            >
              Bộ đề {String(set).slice(-1)}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ✅ Đây là cách truy cập an toàn
  const quizSet: Quiz[] = quizzes[selectedSet];
  const currentQuiz = quizSet[currentQIdx];

  const handleSelectAnswer = (option: string) => {
    setAnswers({ ...answers, [currentQIdx]: option });
  };

  const handleNext = () => {
    if (currentQIdx < quizSet.length - 1) {
      setCurrentQIdx(currentQIdx + 1);
    } else {
      setShowResult(true);
    }
  };

  const handlePrev = () => {
    if (currentQIdx > 0) setCurrentQIdx(currentQIdx - 1);
  };

  const handleReset = () => {
    setSelectedSet(null);
    setCurrentQIdx(0);
    setAnswers({});
    setShowResult(false);
    setReviewWrong(false);
    setCurrentWrongIdx(0);
  };

  const wrongAnswers = quizSet.filter(
    (_, idx) => answers[idx] && answers[idx] !== quizSet[idx].answer
  );

  const score = quizSet.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.answer ? 1 : 0),
    0
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-blue-100 p-5 text-gray-900">
      <h1 className="text-3xl font-bold text-center mb-5">
        Quiz React đơn giản 🎯
      </h1>

      {!showResult ? (
        // Hiển thị từng câu hỏi
        <div className="w-full max-w-md p-4 bg-white rounded-lg shadow flex flex-col gap-4">
          <p className="font-bold">
            Câu {currentQIdx + 1}: {currentQuiz.question}
          </p>
          <div className="flex flex-col gap-2">
            {currentQuiz.options.map((opt: string) => (
              <button
                key={opt}
                className={`px-2 py-1 border border-gray-300 rounded hover:bg-gray-200 text-left ${
                  answers[currentQIdx] === opt ? "bg-gray-300" : ""
                } text-gray-900`}
                onClick={() => handleSelectAnswer(opt)}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="flex justify-between mt-2">
            {currentQIdx > 0 ? (
              <button
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                onClick={handlePrev}
              >
                Câu trước
              </button>
            ) : (
              <div />
            )}

            <button
              className="px-4 py-2 bg-green-200 text-gray-800  rounded hover:bg-green-500 disabled:opacity-50"
              disabled={!answers[currentQIdx]}
              onClick={handleNext}
            >
              {currentQIdx < quizSet.length - 1 ? "Câu tiếp theo" : "Nộp bài"}
            </button>
          </div>
        </div>
      ) : !reviewWrong ? (
        // Hiển thị điểm + 2 nút
        <div className="flex flex-col items-center gap-4">
          <p className="font-bold text-4xl text-gray-900">
            Điểm: {score} / {quizSet.length}
          </p>
          <div className="flex gap-4">
            <button
              className="px-4 py-2 bg-blue-400 text-white rounded hover:bg-blue-500"
              onClick={() => setReviewWrong(true)}
              disabled={wrongAnswers.length === 0}
            >
              Xem lại câu sai
            </button>
            <button
              className="px-4 py-2 bg-red-400 text-white rounded hover:bg-red-500"
              onClick={handleReset}
            >
              Chọn đề mới
            </button>
          </div>
          {wrongAnswers.length === 0 && (
            <p className="text-gray-700 mt-2">Bạn trả lời đúng tất cả!</p>
          )}
        </div>
      ) : (
        // Xem lại câu sai từng câu
        <div className="flex flex-col items-center gap-4 w-full max-w-md">
          <p className="text-xl font-bold mb-2">
            Xem lại câu sai ({currentWrongIdx + 1} / {wrongAnswers.length})
          </p>

          <div className="p-3 rounded w-full bg-white shadow flex flex-col gap-2">
            <p className="font-bold">
              {quizSet.indexOf(wrongAnswers[currentWrongIdx]) + 1}.{" "}
              {wrongAnswers[currentWrongIdx].question}
            </p>
            {wrongAnswers[currentWrongIdx].options.map((opt) => {
              const isCorrect = opt === wrongAnswers[currentWrongIdx].answer;
              const isSelected =
                answers[quizSet.indexOf(wrongAnswers[currentWrongIdx])] === opt;
              const bgColor = isCorrect
                ? "bg-green-100"
                : isSelected
                ? "bg-red-100"
                : "bg-white";

              return (
                <div
                  key={opt}
                  className={`px-2 py-1 border border-gray-300 rounded text-gray-900 ${bgColor}`}
                >
                  {opt} {isSelected && !isCorrect}
                </div>
              );
            })}
          </div>

          <div
            className={`flex w-full mt-2 ${
              currentWrongIdx === 0
                ? "justify-end"
                : currentWrongIdx === wrongAnswers.length - 1
                ? "justify-start"
                : "justify-between"
            }`}
          >
            {/* Câu trước */}
            {currentWrongIdx > 0 && (
              <button
                className="px-4 py-2 bg-gray-400 text-gray-700 font-bold rounded hover:bg-gray-500"
                onClick={() => setCurrentWrongIdx(currentWrongIdx - 1)}
              >
                Câu trước
              </button>
            )}

            {/* Câu tiếp theo */}
            {currentWrongIdx < wrongAnswers.length - 1 && (
              <button
                className="px-4 py-2 bg-gray-400 text-gray-700 font-bold rounded hover:bg-gray-500"
                onClick={() => setCurrentWrongIdx(currentWrongIdx + 1)}
              >
                Câu tiếp theo
              </button>
            )}
          </div>

          <button
            className="mt-4 px-4 py-2 bg-red-400 text-white rounded hover:bg-red-500"
            onClick={handleReset}
          >
            Chọn đề mới
          </button>
        </div>
      )}
    </div>
  );
}
