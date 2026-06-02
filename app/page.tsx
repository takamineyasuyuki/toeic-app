"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { getTotalStats, getStreak, getWeakList } from "@/lib/storage"

export default function Home() {
  const [stats, setStats] = useState({
    vocabulary: { correct: 0, total: 0 },
    grammar: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
  })
  const [streak, setStreak] = useState(0)
  const [weakCount, setWeakCount] = useState(0)

  useEffect(() => {
    setStats(getTotalStats())
    setStreak(getStreak())
    setWeakCount(getWeakList().length)
  }, [])

  const accuracy = (correct: number, total: number) =>
    total === 0 ? "-" : `${Math.round((correct / total) * 100)}%`

  const modes = [
    {
      href: "/vocabulary",
      label: "語彙",
      emoji: "📖",
      desc: "TOEIC頻出単語をフラッシュカードで暗記",
      color: "from-blue-500 to-blue-600",
      stat: `正答率 ${accuracy(stats.vocabulary.correct, stats.vocabulary.total)}`,
    },
    {
      href: "/grammar",
      label: "文法",
      emoji: "✏️",
      desc: "Part 5/6形式の穴埋め問題で文法力を強化",
      color: "from-emerald-500 to-emerald-600",
      stat: `正答率 ${accuracy(stats.grammar.correct, stats.grammar.total)}`,
    },
    {
      href: "/reading",
      label: "リーディング",
      emoji: "📄",
      desc: "Part 7形式の長文読解で読解力を養う",
      color: "from-violet-500 to-violet-600",
      stat: `正答率 ${accuracy(stats.reading.correct, stats.reading.total)}`,
    },
  ]

  return (
    <main className="min-h-screen p-6 max-w-2xl mx-auto">
      <header className="mb-8 pt-4">
        <h1 className="text-3xl font-bold text-slate-800">TOEIC対策</h1>
        <p className="text-slate-500 mt-1">9月のTOEICに向けて毎日コツコツ学習しよう</p>
      </header>

      <div className="flex gap-4 mb-8">
        <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-orange-500">{streak}</div>
          <div className="text-sm text-slate-500 mt-1">連続学習日数</div>
        </div>
        <Link
          href="/weak-list"
          className="flex-1 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center hover:border-red-200 transition-colors"
        >
          <div className="text-3xl font-bold text-red-400">{weakCount}</div>
          <div className="text-sm text-slate-500 mt-1">苦手リスト</div>
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        {modes.map((mode) => (
          <Link
            key={mode.href}
            href={mode.href}
            className="group bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all flex items-center gap-4"
          >
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${mode.color} flex items-center justify-center text-2xl flex-shrink-0`}>
              {mode.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800 text-lg">{mode.label}</div>
              <div className="text-sm text-slate-500 mt-0.5">{mode.desc}</div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-sm font-medium text-slate-600">{mode.stat}</div>
              <div className="text-slate-300 group-hover:text-slate-400 transition-colors text-lg mt-0.5">→</div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}
