"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import readingData from "@/data/reading.json"
import { addToWeakList, removeFromWeakList, saveStudyRecord } from "@/lib/storage"

type Passage = typeof readingData[0]
type Question = Passage["questions"][0]
type Phase = "reading" | "answering" | "explained" | "result"

export default function ReadingPage() {
  const [passages] = useState<Passage[]>(() => [...readingData].sort(() => Math.random() - 0.5))
  const [pIndex, setPIndex] = useState(0)
  const [qIndex, setQIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>("reading")
  const [selected, setSelected] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const [total, setTotal] = useState(0)

  const passage = passages[pIndex]
  const question: Question = passage.questions[qIndex]
  const isCorrect = selected === question.answer

  const startAnswering = () => setPhase("answering")

  const handleSelect = useCallback(
    (i: number) => {
      if (phase !== "answering") return
      setSelected(i)
      setPhase("explained")
      const newCorrect = correct + (i === question.answer ? 1 : 0)
      const newTotal = total + 1
      setCorrect(newCorrect)
      setTotal(newTotal)

      if (i !== question.answer) {
        addToWeakList({ id: question.id, type: "reading", question: question.question, addedAt: new Date().toISOString() })
      } else {
        removeFromWeakList(question.id)
      }

      const totalQuestions = passages.reduce((acc, p) => acc + p.questions.length, 0)
      const answeredSoFar = passages.slice(0, pIndex).reduce((acc, p) => acc + p.questions.length, 0) + qIndex + 1
      if (answeredSoFar >= totalQuestions) {
        saveStudyRecord("reading", newCorrect, newTotal)
      }
    },
    [phase, question, correct, total, pIndex, qIndex, passages]
  )

  const next = () => {
    if (qIndex + 1 < passage.questions.length) {
      setQIndex((i) => i + 1)
      setSelected(null)
      setPhase("answering")
    } else if (pIndex + 1 < passages.length) {
      setPIndex((i) => i + 1)
      setQIndex(0)
      setSelected(null)
      setPhase("reading")
    } else {
      setPhase("result")
    }
  }

  if (phase === "result") {
    const rate = Math.round((correct / total) * 100)
    return (
      <main className="min-h-screen p-6 max-w-2xl mx-auto flex flex-col items-center justify-center gap-6">
        <div className="text-5xl">🎉</div>
        <h2 className="text-2xl font-bold text-slate-800">セッション完了！</h2>
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 w-full text-center">
          <div className="text-6xl font-bold text-violet-500 mb-2">{rate}%</div>
          <div className="text-slate-500">{correct} / {total} 正解</div>
        </div>
        <Link href="/" className="w-full">
          <button className="w-full py-3 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors">
            トップに戻る
          </button>
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors text-sm">← 戻る</Link>
        <span className="text-slate-300">|</span>
        <span className="text-sm text-slate-500">文章 {pIndex + 1}/{passages.length}</span>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-block bg-violet-50 text-violet-600 text-xs px-2 py-1 rounded-full">{passage.type}</span>
          <span className="font-medium text-slate-700">{passage.title}</span>
        </div>
        <pre className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap font-sans">{passage.passage}</pre>
      </div>

      {phase === "reading" && (
        <button
          onClick={startAnswering}
          className="w-full py-3 rounded-xl bg-violet-500 text-white font-medium hover:bg-violet-600 transition-colors"
        >
          設問に答える
        </button>
      )}

      {(phase === "answering" || phase === "explained") && (
        <>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mb-4">
            <div className="text-xs text-slate-400 mb-2">Q{qIndex + 1} / {passage.questions.length}</div>
            <p className="text-slate-800 font-medium">{question.question}</p>
          </div>

          <div className="flex flex-col gap-3 mb-4">
            {question.options.map((opt, i) => {
              let style = "bg-white border-slate-100 text-slate-700 hover:border-violet-200 hover:bg-violet-50"
              if (phase === "explained") {
                if (i === question.answer) style = "bg-emerald-50 border-emerald-300 text-emerald-700"
                else if (i === selected) style = "bg-red-50 border-red-300 text-red-600"
                else style = "bg-white border-slate-100 text-slate-400"
              }
              return (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  className={`w-full p-4 rounded-xl border text-left font-medium transition-colors ${style}`}
                >
                  <span className="text-xs mr-2 opacity-60">{String.fromCharCode(65 + i)}.</span>
                  {opt}
                </button>
              )
            })}
          </div>

          {phase === "explained" && (
            <>
              <div className={`rounded-xl p-4 mb-4 ${isCorrect ? "bg-emerald-50 border border-emerald-100" : "bg-red-50 border border-red-100"}`}>
                <div className={`font-bold mb-1 ${isCorrect ? "text-emerald-700" : "text-red-600"}`}>
                  {isCorrect ? "正解！" : "不正解"}
                </div>
                <p className="text-slate-600 text-sm">{question.explanation}</p>
              </div>
              <button
                onClick={next}
                className="w-full py-3 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors"
              >
                {pIndex + 1 >= passages.length && qIndex + 1 >= passage.questions.length ? "結果を見る" : "次へ"}
              </button>
            </>
          )}
        </>
      )}
    </main>
  )
}
