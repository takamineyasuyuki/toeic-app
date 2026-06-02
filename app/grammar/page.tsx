"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import grammarData from "@/data/grammar.json"
import { addToWeakList, removeFromWeakList, saveStudyRecord } from "@/lib/storage"

type Question = typeof grammarData[0]
type Phase = "answering" | "explained" | "result"

export default function GrammarPage() {
  const [questions] = useState<Question[]>(() => [...grammarData].sort(() => Math.random() - 0.5))
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>("answering")
  const [selected, setSelected] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const [total, setTotal] = useState(0)

  const q = questions[index]
  const isCorrect = selected === q.answer

  const handleSelect = useCallback(
    (i: number) => {
      if (phase !== "answering") return
      setSelected(i)
      setPhase("explained")
      const newCorrect = correct + (i === q.answer ? 1 : 0)
      const newTotal = total + 1
      setCorrect(newCorrect)
      setTotal(newTotal)

      if (i !== q.answer) {
        addToWeakList({ id: q.id, type: "grammar", question: q.question, addedAt: new Date().toISOString() })
      } else {
        removeFromWeakList(q.id)
      }

      if (index + 1 >= questions.length) {
        saveStudyRecord("grammar", newCorrect, newTotal)
      }
    },
    [phase, q, correct, total, index, questions.length]
  )

  const next = () => {
    if (index + 1 >= questions.length) {
      setPhase("result")
    } else {
      setIndex((i) => i + 1)
      setSelected(null)
      setPhase("answering")
    }
  }

  if (phase === "result") {
    const rate = Math.round((correct / total) * 100)
    return (
      <main className="min-h-screen p-6 max-w-2xl mx-auto flex flex-col items-center justify-center gap-6">
        <div className="text-5xl">🎉</div>
        <h2 className="text-2xl font-bold text-slate-800">セッション完了！</h2>
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 w-full text-center">
          <div className="text-6xl font-bold text-emerald-500 mb-2">{rate}%</div>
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
        <span className="text-sm text-slate-500">{index + 1} / {questions.length}</span>
        <div className="flex-1 bg-slate-100 rounded-full h-1.5">
          <div
            className="bg-emerald-500 h-1.5 rounded-full transition-all"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-4">
        <div className="inline-block bg-emerald-50 text-emerald-600 text-xs px-2 py-1 rounded-full mb-3">{q.category}</div>
        <p className="text-slate-500 text-sm mb-2">{q.translation}</p>
        <p className="text-slate-800 font-medium text-lg leading-relaxed">{q.question}</p>
      </div>

      <div className="flex flex-col gap-3 mb-4">
        {q.options.map((opt, i) => {
          let style = "bg-white border-slate-100 text-slate-700 hover:border-emerald-200 hover:bg-emerald-50"
          if (phase === "explained") {
            if (i === q.answer) style = "bg-emerald-50 border-emerald-300 text-emerald-700"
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
        <div className={`rounded-xl p-4 mb-4 ${isCorrect ? "bg-emerald-50 border border-emerald-100" : "bg-red-50 border border-red-100"}`}>
          <div className={`font-bold mb-1 ${isCorrect ? "text-emerald-700" : "text-red-600"}`}>
            {isCorrect ? "正解！" : "不正解"}
          </div>
          <p className="text-slate-600 text-sm">{q.explanation}</p>
        </div>
      )}

      {phase === "explained" && (
        <button
          onClick={next}
          className="w-full py-3 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors"
        >
          {index + 1 >= questions.length ? "結果を見る" : "次の問題"}
        </button>
      )}
    </main>
  )
}
