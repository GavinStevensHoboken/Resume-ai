'use client'
import ReactMarkdown from 'react-markdown'
import { useState } from "react"

export default function Home(){
  const [resume, setResume] = useState('')
  const [jd, setJd] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleAnalyze(){
    setLoading(true)
    setResult('')

    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({resume, jd})
    })

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()

    while(true) {
      const {done, value} = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      setResult(prev => prev+text)
      await new Promise(resolve => setTimeout(resolve, 50))
    }

    setLoading(false)
  }

  return (
    <main className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">AI Resume Analyzer</h1>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block font-semibold mb-2">Your Resume</label>
          <textarea
            className="w-full h-64 border rounded p-3"
            placeholder="Paste your resume here..."
            value={resume}
            onChange={e => setResume(e.target.value)}
            />
        </div>
        <div>
          <label className="block font-semibold mb-2">Job Description</label>
          <textarea
            className="w-full h-64 border rounded p-3"
            placeholder="Paste the job description here..."
            value={jd}
            onChange={e => setJd(e.target.value)}
            />
        </div>
      </div>
      <button
        onClick={handleAnalyze}
        disabled={loading || !resume || !jd}
        className="bg-blue-600 text-white px-6 py-3 rounded font-semibold disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Analyze'}
      </button>
      {result && (
        <div className="mt-8 p-6 bg-gray-50 rounded border">
          <h2 className="text-x1 font-bold mb-4">Analysis Result</h2>
          <ReactMarkdown>{result}</ReactMarkdown>
        </div>
      )}
    </main>
  )
}