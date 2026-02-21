'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import {
  Zap, Sparkles, Search, Target, FileText, Image as ImageIcon, Gift,
  Loader2, AlertCircle, CheckCircle2, Copy, Download, RotateCcw,
  BookOpen, DollarSign, ChevronRight, Clock, Star, TrendingUp,
  Layers, Check, Bot, Award, Package, Eye
} from 'lucide-react'

const AGENT_ID = '699a0247cd25e10941100a06'

// --- TypeScript Interfaces ---

interface Offer {
  dream_outcome: string
  perceived_likelihood: string
  time_delay: string
  effort_sacrifice: string
  key_features: string[]
}

interface OutlineSection {
  section_title: string
  bullet_points: string[]
}

interface Bonus {
  name: string
  format: string
  benefit: string
}

interface OTO {
  name: string
  price: number
  description: string
  deliverables: string[]
}

interface WorkbookSection {
  section: string
  description: string
}

interface AssetSprintResult {
  ebook_title: string
  title_options: string[]
  title_rationale: string
  customer_pains: string[]
  solutions: string[]
  offer: Offer
  outline: OutlineSection[]
  ebook_content: string
  bonuses: Bonus[]
  oto: OTO
  workbook_outline: WorkbookSection[]
}

// --- Sample Data ---

const SAMPLE_DATA: AssetSprintResult = {
  ebook_title: "The Productivity Blueprint: 10 Proven Systems to Reclaim 3 Hours Every Day",
  title_options: [
    "The Productivity Blueprint: 10 Proven Systems to Reclaim 3 Hours Every Day",
    "Peak Performance Playbook: Master Your Time, Energy & Focus",
    "The 80/20 Productivity System: Work Less, Achieve More"
  ],
  title_rationale: "The winning title was selected because it combines a specific, measurable promise (reclaim 3 hours) with a proven-systems framework that builds credibility. The 'Blueprint' metaphor suggests a structured, easy-to-follow approach that appeals to professionals overwhelmed by competing demands.",
  customer_pains: [
    "Feeling overwhelmed by an ever-growing to-do list that never gets completed",
    "Constantly working long hours but not making meaningful progress on important goals",
    "Struggling to maintain focus in a world of constant notifications and interruptions",
    "Experiencing burnout from poor work-life boundaries and always being 'on'",
    "Wasting time on low-value tasks while critical projects get postponed",
    "Feeling guilty about not being productive enough despite working hard",
    "Lacking a reliable system to organize tasks, projects, and priorities",
    "Procrastinating on important work and falling into reactive mode",
    "Missing deadlines and feeling stressed about time management failures",
    "Unable to delegate effectively, leading to bottleneck and overwork"
  ],
  solutions: [
    "Implement the Priority Matrix system to instantly identify high-impact tasks",
    "Use time-blocking techniques to create focused work sessions of 90 minutes",
    "Set up digital minimalism protocols to eliminate 80% of distractions",
    "Establish firm work-life boundaries with automated shutdown routines",
    "Apply the 80/20 rule to eliminate low-value activities systematically",
    "Build a weekly review habit that provides clarity and reduces guilt",
    "Deploy the GTD (Getting Things Done) capture system for task organization",
    "Use implementation intentions and habit stacking to beat procrastination",
    "Create buffer time and realistic scheduling to consistently meet deadlines",
    "Develop a delegation framework with clear ownership and accountability"
  ],
  offer: {
    dream_outcome: "Go from overwhelmed and overworked to calm, focused, and achieving 2x results in half the time",
    perceived_likelihood: "98% success rate when all 10 systems are implemented over 30 days, with visible results in the first week",
    time_delay: "See first measurable improvements within 48 hours of implementing System #1. Full transformation in 30 days.",
    effort_sacrifice: "Only 15 minutes per day to set up each system. No special tools or apps required. Works with your existing workflow.",
    key_features: [
      "10 plug-and-play productivity systems with step-by-step instructions",
      "Ready-to-use templates for time blocking, priority matrices, and weekly reviews",
      "Quick-start guide: implement the first system in under 15 minutes",
      "Real-world case studies from busy professionals who reclaimed 3+ hours daily",
      "Troubleshooting guide for common obstacles and setbacks"
    ]
  },
  outline: [
    {
      section_title: "Introduction: Why Most Productivity Advice Fails",
      bullet_points: [
        "The productivity paradox: why working harder makes things worse",
        "The three pillars of sustainable productivity",
        "How to use this book for maximum results"
      ]
    },
    {
      section_title: "Part 1: The Foundation Systems",
      bullet_points: [
        "System #1: The Priority Matrix - Identifying what actually matters",
        "System #2: Time Blocking - Creating focused work sessions",
        "System #3: The Capture System - Never forget a task again"
      ]
    },
    {
      section_title: "Part 2: Eliminating Waste",
      bullet_points: [
        "System #4: Digital Minimalism - Cutting 80% of distractions",
        "System #5: The 80/20 Audit - Finding your highest-value activities",
        "System #6: Delegation Framework - Stop being the bottleneck"
      ]
    },
    {
      section_title: "Part 3: Building Momentum",
      bullet_points: [
        "System #7: Implementation Intentions - Beating procrastination",
        "System #8: The Shutdown Routine - Protecting your recovery time",
        "System #9: Weekly Reviews - Maintaining clarity and direction"
      ]
    },
    {
      section_title: "Part 4: Advanced Optimization",
      bullet_points: [
        "System #10: Energy Management - Working with your natural rhythms",
        "Stacking systems for compound productivity gains",
        "Measuring and tracking your productivity transformation"
      ]
    },
    {
      section_title: "Conclusion: Your 30-Day Productivity Transformation Plan",
      bullet_points: [
        "Day-by-day implementation schedule",
        "Common pitfalls and how to avoid them",
        "Next steps and advanced resources"
      ]
    }
  ],
  ebook_content: "# The Productivity Blueprint: 10 Proven Systems to Reclaim 3 Hours Every Day\n\n## Introduction: Why Most Productivity Advice Fails\n\nHere's a truth that most productivity gurus won't tell you: **working harder is not the answer.** In fact, the harder you try to be productive using conventional methods, the more overwhelmed you become.\n\nThe average professional spends 28% of their workday managing email, 23% in meetings, and another 20% searching for information. That leaves less than 30% for actual meaningful work. **This book changes that equation entirely.**\n\n### The Three Pillars of Sustainable Productivity\n\nTrue productivity rests on three interconnected pillars:\n\n1. **Clarity** - Knowing exactly what to work on and why\n2. **Focus** - Eliminating distractions and creating deep work conditions\n3. **Recovery** - Managing energy, not just time\n\n## Part 1: The Foundation Systems\n\n### System #1: The Priority Matrix\n\nNot all tasks are created equal. The Priority Matrix helps you categorize every task into four quadrants:\n\n- **Quadrant 1: Urgent + Important** - Crisis management, deadlines\n- **Quadrant 2: Not Urgent + Important** - Strategic work, growth, prevention\n- **Quadrant 3: Urgent + Not Important** - Interruptions, most emails\n- **Quadrant 4: Not Urgent + Not Important** - Time wasters, busywork\n\nThe goal is to spend **70% or more** of your time in Quadrant 2. This is where transformation happens.\n\n### System #2: Time Blocking\n\nTime blocking is the practice of assigning specific tasks to specific time periods. Here's how to implement it:\n\n1. Start with your **top 3 priorities** for the day\n2. Block **90-minute focus sessions** for deep work\n3. Schedule **buffer time** between blocks for transitions\n4. Protect your blocks like important meetings\n\n**Pro tip:** Schedule your most important work during your peak energy hours.\n\n### System #3: The Capture System\n\nYour brain is for **having ideas, not holding them.** The capture system ensures nothing falls through the cracks:\n\n- Use a single trusted inbox for all incoming tasks and ideas\n- Process your inbox daily using the 2-minute rule\n- If it takes less than 2 minutes, do it now\n- If it takes more, schedule it or delegate it\n\n## Part 2: Eliminating Waste\n\n### System #4: Digital Minimalism\n\nThe average person checks their phone 96 times per day. Each interruption costs 23 minutes of recovery time. Here's how to fight back:\n\n- **Turn off all non-essential notifications** on day one\n- **Batch email checking** to 3 times per day\n- **Use website blockers** during focus sessions\n- **Create a distraction log** to track and eliminate patterns\n\n### System #5: The 80/20 Audit\n\nVilfredo Pareto discovered that 80% of results come from 20% of efforts. Apply this to your work:\n\n1. List all your recurring activities for the past month\n2. Identify which 20% produced 80% of your results\n3. **Double down** on high-value activities\n4. **Eliminate, automate, or delegate** the rest\n\n### System #6: The Delegation Framework\n\nStop being the bottleneck. Effective delegation follows the **RACI model:**\n\n- **Responsible** - Who does the work?\n- **Accountable** - Who owns the outcome?\n- **Consulted** - Who provides input?\n- **Informed** - Who needs to know?\n\n## Part 3: Building Momentum\n\n### System #7: Implementation Intentions\n\nResearch shows that people who create implementation intentions are **2-3x more likely** to follow through. The formula is simple:\n\n**\"When [SITUATION], I will [BEHAVIOR].\"**\n\nExamples:\n- When I sit at my desk at 9 AM, I will start my first focus block\n- When I feel the urge to check social media, I will add the thought to my capture system\n\n### System #8: The Shutdown Routine\n\nBurnout is not a badge of honor. A proper shutdown routine protects your recovery time:\n\n1. Review what you accomplished today\n2. Move incomplete tasks to tomorrow's plan\n3. Write tomorrow's top 3 priorities\n4. Close all work applications\n5. Say the shutdown phrase: **\"Shutdown complete.\"**\n\n### System #9: Weekly Reviews\n\nThe weekly review is the **keystone habit** that makes all other systems work:\n\n- Review last week's accomplishments and misses\n- Process all open loops and pending items\n- Set next week's priorities aligned with your goals\n- Schedule focus blocks for high-priority work\n- Celebrate wins and adjust strategies\n\n## Part 4: Advanced Optimization\n\n### System #10: Energy Management\n\nTime is fixed; energy is variable. Managing energy means:\n\n- **Physical:** Sleep 7-8 hours, exercise 30 minutes daily\n- **Mental:** Take breaks every 90 minutes, practice mindfulness\n- **Emotional:** Connect with positive people, manage stress proactively\n- **Spiritual:** Align work with purpose and values\n\n## Conclusion: Your 30-Day Transformation Plan\n\n**Week 1:** Implement Systems 1-3 (Foundation)\n**Week 2:** Implement Systems 4-6 (Elimination)\n**Week 3:** Implement Systems 7-9 (Momentum)\n**Week 4:** Implement System 10 and optimize all systems\n\n**Remember:** Productivity is not about doing more. It's about doing what matters. Start today, start small, and watch as three hours magically reappear in your day.\n\n*Your transformation begins now.*",
  bonuses: [
    { name: "The 30-Day Productivity Challenge Tracker", format: "Printable PDF", benefit: "Stay accountable with daily checkboxes and progress tracking for all 10 systems" },
    { name: "Priority Matrix Template Pack", format: "Digital Templates (Notion + Sheets)", benefit: "Ready-to-use templates so you can start implementing System #1 in under 5 minutes" },
    { name: "The Deep Focus Audio Collection", format: "MP3 Audio Files", benefit: "3 curated ambient soundscapes designed to enhance concentration during focus blocks" },
    { name: "Email Scripts for Boundary Setting", format: "Copy-Paste Templates", benefit: "Professional email templates to say no, delegate, and protect your time without guilt" },
    { name: "Weekly Review Masterclass", format: "Video Training (45 min)", benefit: "Step-by-step walkthrough of the perfect weekly review with real-world examples" }
  ],
  oto: {
    name: "The Productivity Accelerator VIP Package",
    price: 47,
    description: "Get personalized implementation support with advanced strategies, private community access, and quarterly productivity audits to ensure you stay on track.",
    deliverables: [
      "Advanced Productivity Playbook (50+ pages of expert-level strategies)",
      "Private community access for accountability and networking",
      "Quarterly productivity audit templates and scorecards",
      "Bonus: Interview series with 5 productivity experts",
      "Lifetime updates to all materials and templates"
    ]
  },
  workbook_outline: [
    { section: "Self-Assessment: Where Are You Now?", description: "Complete a comprehensive productivity audit to establish your baseline metrics and identify your biggest time leaks." },
    { section: "System Implementation Worksheets", description: "Step-by-step guided worksheets for implementing each of the 10 productivity systems, with space for notes and customization." },
    { section: "Weekly Planning & Review Templates", description: "Reproducible weekly planning pages with priority matrices, time blocking grids, and reflection prompts." },
    { section: "Habit Tracker & Accountability Log", description: "30-day habit tracking grid to monitor your consistency with each system, plus journaling prompts for daily wins." },
    { section: "Transformation Measurement & Next Steps", description: "End-of-program assessment to measure your productivity gains and create a plan for continued growth." }
  ]
}

const SAMPLE_COVER_IMAGE = "https://placehold.co/600x800/4c1d95/e9d5ff?text=The+Productivity%0ABlueprint&font=playfair-display"

const EXAMPLE_KEYWORDS = ["productivity", "weight loss", "personal finance", "AI tools", "real estate", "meditation", "freelancing"]

// --- Markdown Renderer ---

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) {
    const italicParts = text.split(/\*(.*?)\*/g)
    if (italicParts.length === 1) return text
    return italicParts.map((part, i) =>
      i % 2 === 1 ? <em key={i} className="italic">{part}</em> : <React.Fragment key={i}>{part}</React.Fragment>
    )
  }
  return parts.map((part, i) => {
    if (i % 2 === 1) return <strong key={i} className="font-semibold">{part}</strong>
    const italicParts = part.split(/\*(.*?)\*/g)
    if (italicParts.length === 1) return <React.Fragment key={i}>{part}</React.Fragment>
    return (
      <React.Fragment key={i}>
        {italicParts.map((ip, j) =>
          j % 2 === 1 ? <em key={`${i}-${j}`} className="italic">{ip}</em> : <React.Fragment key={`${i}-${j}`}>{ip}</React.Fragment>
        )}
      </React.Fragment>
    )
  })
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-base mt-4 mb-1 text-purple-300">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-bold text-lg mt-6 mb-2 text-purple-200">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-xl mt-8 mb-3 text-purple-100">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm text-slate-300">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm text-slate-300">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-2" />
        return <p key={i} className="text-sm text-slate-300 leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

// --- Loading Phase Config ---

const LOADING_PHASES = [
  { label: 'Researching market pains...', icon: Search, color: 'text-blue-400' },
  { label: 'Crafting $100M offer...', icon: Target, color: 'text-amber-400' },
  { label: 'Writing ebook manuscript...', icon: FileText, color: 'text-emerald-400' },
  { label: 'Generating cover image...', icon: ImageIcon, color: 'text-purple-400' },
  { label: 'Building value enhancer...', icon: Gift, color: 'text-pink-400' },
]

// --- ErrorBoundary ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm hover:bg-purple-700 transition-colors">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Stat Card ---

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string; color: string }) {
  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 text-center">
      <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
      <div className="text-xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400 mt-1">{label}</div>
    </div>
  )
}

// --- Main Page ---

export default function Page() {
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AssetSprintResult | null>(null)
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [currentPhase, setCurrentPhase] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [copied, setCopied] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const phaseIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const displayData = showSampleData && !result ? SAMPLE_DATA : result
  const displayImage = showSampleData && !result ? SAMPLE_COVER_IMAGE : coverImageUrl

  useEffect(() => {
    if (loading) {
      setCurrentPhase(0)
      setElapsedTime(0)
      phaseIntervalRef.current = setInterval(() => {
        setCurrentPhase(prev => (prev < LOADING_PHASES.length - 1 ? prev + 1 : prev))
      }, 15000)
      timerIntervalRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1)
      }, 1000)
    } else {
      if (phaseIntervalRef.current) clearInterval(phaseIntervalRef.current)
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    }
    return () => {
      if (phaseIntervalRef.current) clearInterval(phaseIntervalRef.current)
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    }
  }, [loading])

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs.toString().padStart(2, '0')}s`
  }, [])

  const wordCount = useCallback((text: string | undefined) => {
    if (!text) return 0
    return text.split(/\s+/).filter(w => w.length > 0).length
  }, [])

  const handleGenerate = async () => {
    if (!keyword.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    setCoverImageUrl(null)
    setActiveTab('overview')
    setShowSampleData(false)
    setActiveAgentId(AGENT_ID)

    try {
      const res = await callAIAgent(keyword.trim(), AGENT_ID)
      if (res.success && res?.response?.status === 'success') {
        const data = res?.response?.result as AssetSprintResult
        setResult(data)
        const files = Array.isArray(res?.module_outputs?.artifact_files) ? res.module_outputs.artifact_files : []
        const imgUrl = files?.[0]?.file_url ?? null
        setCoverImageUrl(imgUrl)
      } else {
        setError(res?.response?.message ?? 'Generation failed. Please try again.')
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(message)
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleStartOver = () => {
    setResult(null)
    setCoverImageUrl(null)
    setKeyword('')
    setError(null)
    setActiveTab('overview')
    setShowSampleData(false)
  }

  const handleCopy = async (text: string) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const progressValue = loading ? Math.min(((currentPhase + 1) / LOADING_PHASES.length) * 100, 95) : 0

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
        {/* Header */}
        <header className="border-b border-white/10 bg-white/5 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-500/25">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">AI Asset Sprint</h1>
                <p className="text-xs text-slate-400">AI-Powered Digital Product Engine</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {(displayData) && (
                <Button variant="ghost" size="sm" onClick={handleStartOver} className="text-slate-400 hover:text-white hover:bg-white/10">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Start Over
                </Button>
              )}
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
                <Label htmlFor="sample-toggle" className="text-xs text-slate-400 cursor-pointer">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                />
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Input Section - show when no results and not loading */}
          {!displayData && !loading && (
            <div className="max-w-2xl mx-auto pt-12 sm:pt-20">
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-1.5 mb-6">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-purple-300 font-medium">One Keyword. Complete Digital Product.</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 leading-tight">Create a Complete Digital Product in Minutes</h2>
                <p className="text-slate-400 text-base max-w-lg mx-auto">Enter a keyword and get a full ebook, AI-generated cover image, market research, and value enhancer package -- all powered by AI.</p>
              </div>

              <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-2xl shadow-purple-500/5">
                <CardContent className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Input
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="Enter your niche keyword (e.g., productivity, fitness, investing...)"
                      className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500 h-12 text-base focus:border-purple-500 focus:ring-purple-500/20"
                      onKeyDown={(e) => { if (e.key === 'Enter') handleGenerate() }}
                    />
                    <Button
                      onClick={handleGenerate}
                      disabled={!keyword.trim() || loading}
                      className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white h-12 px-6 shadow-lg shadow-purple-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/30"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Digital Assets
                    </Button>
                  </div>

                  <div className="mt-5">
                    <p className="text-xs text-slate-500 mb-2">Try these examples:</p>
                    <div className="flex flex-wrap gap-2">
                      {EXAMPLE_KEYWORDS.map((kw) => (
                        <button
                          key={kw}
                          onClick={() => setKeyword(kw)}
                          className="px-3 py-1.5 text-xs bg-white/5 hover:bg-purple-500/20 border border-white/10 hover:border-purple-500/30 rounded-full text-slate-400 hover:text-purple-300 transition-all duration-200 cursor-pointer"
                        >
                          {kw}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Error State */}
              {error && (
                <Card className="mt-6 bg-red-500/10 border-red-500/20">
                  <CardContent className="p-6 flex items-start gap-4">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-red-300 mb-1">Generation Failed</h3>
                      <p className="text-xs text-red-400/80">{error}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleGenerate} className="text-red-300 hover:text-red-200 hover:bg-red-500/10 shrink-0">
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Retry
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Features Row */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-10">
                {[
                  { icon: Search, label: 'Market Research', color: 'text-blue-400' },
                  { icon: Target, label: '$100M Offer', color: 'text-amber-400' },
                  { icon: FileText, label: 'Full Ebook', color: 'text-emerald-400' },
                  { icon: ImageIcon, label: 'Cover Image', color: 'text-purple-400' },
                  { icon: Gift, label: 'Value Enhancer', color: 'text-pink-400' },
                ].map((f) => (
                  <div key={f.label} className="flex flex-col items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                    <f.icon className={`w-5 h-5 ${f.color}`} />
                    <span className="text-xs text-slate-400">{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="max-w-lg mx-auto pt-16 sm:pt-24 text-center">
              <div className="relative mb-8">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-2xl shadow-purple-500/30 animate-pulse">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
              </div>

              <h2 className="text-xl font-bold text-white mb-2">Creating Your Digital Assets</h2>
              <p className="text-slate-400 text-sm mb-1">Keyword: <span className="text-purple-300 font-medium">{keyword}</span></p>
              <div className="flex items-center justify-center gap-2 text-slate-500 text-sm mb-8">
                <Clock className="w-4 h-4" />
                <span>Elapsed: {formatTime(elapsedTime)}</span>
              </div>

              <div className="mb-8">
                <Progress value={progressValue} className="h-2 bg-white/10" />
              </div>

              <div className="space-y-3">
                {LOADING_PHASES.map((phase, idx) => {
                  const PhaseIcon = phase.icon
                  const isActive = idx === currentPhase
                  const isComplete = idx < currentPhase
                  return (
                    <div
                      key={phase.label}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 ${isActive ? 'bg-white/10 border border-white/20 shadow-lg' : isComplete ? 'bg-white/5 border border-white/5' : 'opacity-40 border border-transparent'}`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : isActive ? (
                        <Loader2 className={`w-5 h-5 ${phase.color} animate-spin shrink-0`} />
                      ) : (
                        <PhaseIcon className="w-5 h-5 text-slate-500 shrink-0" />
                      )}
                      <span className={`text-sm ${isActive ? 'text-white font-medium' : isComplete ? 'text-slate-400' : 'text-slate-600'}`}>
                        {phase.label}
                      </span>
                      {isComplete && <span className="ml-auto text-xs text-emerald-400">Done</span>}
                    </div>
                  )
                })}
              </div>

              <p className="text-xs text-slate-500 mt-8">This typically takes 2-4 minutes. Please don&apos;t close this page.</p>
            </div>
          )}

          {/* Results Section */}
          {displayData && !loading && (
            <div className="mt-4">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-white/5 border border-white/10 p-1 mb-6 flex flex-wrap h-auto gap-1">
                  {[
                    { value: 'overview', label: 'Overview', icon: Eye },
                    { value: 'research', label: 'Market Research', icon: Search },
                    { value: 'ebook', label: 'Ebook', icon: BookOpen },
                    { value: 'enhancer', label: 'Value Enhancer', icon: Gift },
                    { value: 'cover', label: 'Cover Image', icon: ImageIcon },
                  ].map((tab) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-400 text-xs sm:text-sm px-3 py-2 rounded-md transition-all duration-200 flex items-center gap-1.5"
                    >
                      <tab.icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>

                {/* Tab: Overview */}
                <TabsContent value="overview" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Cover Image */}
                    <div className="lg:col-span-1">
                      <Card className="bg-white/5 backdrop-blur-sm border-white/10 overflow-hidden h-full">
                        <CardContent className="p-4 flex items-center justify-center h-full min-h-[320px]">
                          {displayImage ? (
                            <img
                              src={displayImage}
                              alt={displayData?.ebook_title ?? 'Ebook cover'}
                              className="w-full max-w-[280px] rounded-lg shadow-2xl shadow-purple-500/20 object-contain"
                            />
                          ) : (
                            <div className="w-full max-w-[280px] aspect-[3/4] bg-gradient-to-br from-purple-900/40 to-slate-800/40 rounded-lg flex items-center justify-center border border-white/10">
                              <div className="text-center p-6">
                                <ImageIcon className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                                <p className="text-xs text-slate-500">Cover image not available</p>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>

                    {/* Title & Info */}
                    <div className="lg:col-span-2 space-y-4">
                      <div>
                        <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 mb-3">Generated Ebook</Badge>
                        <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight mb-3">
                          {displayData?.ebook_title ?? 'Untitled Ebook'}
                        </h2>
                      </div>

                      {displayData?.title_rationale && (
                        <Card className="bg-white/5 border-white/10">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <Star className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs font-medium text-amber-300 mb-1">Why This Title?</p>
                                <p className="text-sm text-slate-300 leading-relaxed">{displayData.title_rationale}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Title Alternatives */}
                      {Array.isArray(displayData?.title_options) && displayData.title_options.length > 1 && (
                        <Card className="bg-white/5 border-white/10">
                          <CardContent className="p-4">
                            <p className="text-xs font-medium text-slate-400 mb-2">Alternative Titles Considered</p>
                            <div className="space-y-1.5">
                              {displayData.title_options.map((title, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-sm text-slate-400">
                                  <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
                                  <span>{title}</span>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Quick Stats */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <StatCard icon={AlertCircle} label="Pain Points" value={String(Array.isArray(displayData?.customer_pains) ? displayData.customer_pains.length : 0)} color="text-red-400" />
                        <StatCard icon={Layers} label="Sections" value={String(Array.isArray(displayData?.outline) ? displayData.outline.length : 0)} color="text-blue-400" />
                        <StatCard icon={Gift} label="Bonuses" value={String(Array.isArray(displayData?.bonuses) ? displayData.bonuses.length : 0)} color="text-pink-400" />
                        <StatCard icon={FileText} label="Words" value={String(wordCount(displayData?.ebook_content)?.toLocaleString() ?? '0')} color="text-emerald-400" />
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Tab: Market Research */}
                <TabsContent value="research" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Customer Pains */}
                    <Card className="bg-white/5 backdrop-blur-sm border-white/10">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2 text-red-300">
                          <AlertCircle className="w-4 h-4" />
                          Customer Pains
                        </CardTitle>
                        <CardDescription className="text-slate-500 text-xs">Key problems your target audience faces</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-[400px] pr-3">
                          <div className="space-y-2.5">
                            {Array.isArray(displayData?.customer_pains) && displayData.customer_pains.map((pain, idx) => (
                              <div key={idx} className="flex items-start gap-3 bg-red-500/5 border border-red-500/10 rounded-lg p-3">
                                <span className="text-xs font-bold text-red-400/60 bg-red-500/10 rounded-full w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">{idx + 1}</span>
                                <p className="text-sm text-slate-300 leading-relaxed">{pain}</p>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </CardContent>
                    </Card>

                    {/* Solutions */}
                    <Card className="bg-white/5 backdrop-blur-sm border-white/10">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2 text-emerald-300">
                          <CheckCircle2 className="w-4 h-4" />
                          Solutions
                        </CardTitle>
                        <CardDescription className="text-slate-500 text-xs">Corresponding solutions for each pain point</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-[400px] pr-3">
                          <div className="space-y-2.5">
                            {Array.isArray(displayData?.solutions) && displayData.solutions.map((solution, idx) => (
                              <div key={idx} className="flex items-start gap-3 bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-3">
                                <span className="text-xs font-bold text-emerald-400/60 bg-emerald-500/10 rounded-full w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">{idx + 1}</span>
                                <p className="text-sm text-slate-300 leading-relaxed">{solution}</p>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  </div>

                  {/* $100M Offer Framework */}
                  <Card className="bg-white/5 backdrop-blur-sm border-white/10">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2 text-amber-300">
                        <Target className="w-4 h-4" />
                        $100M Offer Framework
                      </CardTitle>
                      <CardDescription className="text-slate-500 text-xs">Alex Hormozi Grand Slam Offer components</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                        {[
                          { label: 'Dream Outcome', value: displayData?.offer?.dream_outcome, icon: Star, color: 'text-amber-400', bg: 'bg-amber-500/5 border-amber-500/10' },
                          { label: 'Perceived Likelihood', value: displayData?.offer?.perceived_likelihood, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/5 border-emerald-500/10' },
                          { label: 'Time Delay', value: displayData?.offer?.time_delay, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/5 border-blue-500/10' },
                          { label: 'Effort & Sacrifice', value: displayData?.offer?.effort_sacrifice, icon: Zap, color: 'text-purple-400', bg: 'bg-purple-500/5 border-purple-500/10' },
                        ].map((item) => (
                          <div key={item.label} className={`rounded-lg p-4 border ${item.bg}`}>
                            <div className="flex items-center gap-2 mb-2">
                              <item.icon className={`w-4 h-4 ${item.color}`} />
                              <span className="text-xs font-medium text-slate-400">{item.label}</span>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed">{item.value ?? 'N/A'}</p>
                          </div>
                        ))}
                      </div>

                      {Array.isArray(displayData?.offer?.key_features) && displayData.offer.key_features.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-slate-400 mb-3">Key Features</p>
                          <div className="space-y-2">
                            {displayData.offer.key_features.map((feature, idx) => (
                              <div key={idx} className="flex items-start gap-2.5">
                                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                <span className="text-sm text-slate-300">{feature}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Tab: Ebook */}
                <TabsContent value="ebook" className="space-y-6">
                  <Card className="bg-white/5 backdrop-blur-sm border-white/10">
                    <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-5 h-5 text-purple-400" />
                        <h3 className="text-lg font-semibold text-white">{displayData?.ebook_title ?? 'Untitled'}</h3>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">{wordCount(displayData?.ebook_content)?.toLocaleString()} words</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(displayData?.ebook_content ?? '')}
                          className="text-slate-400 hover:text-white hover:bg-white/10"
                        >
                          {copied ? <Check className="w-4 h-4 mr-1 text-emerald-400" /> : <Copy className="w-4 h-4 mr-1" />}
                          {copied ? 'Copied!' : 'Copy'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Outline */}
                  {Array.isArray(displayData?.outline) && displayData.outline.length > 0 && (
                    <Card className="bg-white/5 backdrop-blur-sm border-white/10">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2 text-purple-300">
                          <Layers className="w-4 h-4" />
                          Outline
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Accordion type="multiple" className="w-full">
                          {displayData.outline.map((section, idx) => (
                            <AccordionItem key={idx} value={`section-${idx}`} className="border-white/10">
                              <AccordionTrigger className="text-sm text-slate-200 hover:text-white py-3 hover:no-underline">
                                <div className="flex items-center gap-2 text-left">
                                  <span className="text-xs font-bold text-purple-400/60 bg-purple-500/10 rounded-full w-6 h-6 flex items-center justify-center shrink-0">{idx + 1}</span>
                                  {section?.section_title ?? `Section ${idx + 1}`}
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <ul className="space-y-1.5 ml-8">
                                  {Array.isArray(section?.bullet_points) && section.bullet_points.map((bp, bpIdx) => (
                                    <li key={bpIdx} className="flex items-start gap-2 text-sm text-slate-400">
                                      <ChevronRight className="w-3 h-3 mt-1 shrink-0 text-purple-500" />
                                      <span>{bp}</span>
                                    </li>
                                  ))}
                                </ul>
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      </CardContent>
                    </Card>
                  )}

                  {/* Full Manuscript */}
                  <Card className="bg-white/5 backdrop-blur-sm border-white/10">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2 text-purple-300">
                          <FileText className="w-4 h-4" />
                          Full Manuscript
                        </CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(displayData?.ebook_content ?? '')}
                          className="text-slate-400 hover:text-white hover:bg-white/10"
                        >
                          {copied ? <Check className="w-4 h-4 mr-1 text-emerald-400" /> : <Copy className="w-4 h-4 mr-1" />}
                          {copied ? 'Copied!' : 'Copy All'}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[600px] pr-4">
                        <div className="max-w-3xl mx-auto">
                          {renderMarkdown(displayData?.ebook_content ?? '')}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Tab: Value Enhancer */}
                <TabsContent value="enhancer" className="space-y-6">
                  {/* Bonus Bundle */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Gift className="w-5 h-5 text-pink-400" />
                      <h3 className="text-lg font-semibold text-white">Bonus Bundle</h3>
                      <Badge className="bg-pink-500/20 text-pink-300 border-pink-500/30 ml-2">{Array.isArray(displayData?.bonuses) ? displayData.bonuses.length : 0} Bonuses</Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.isArray(displayData?.bonuses) && displayData.bonuses.map((bonus, idx) => (
                        <Card key={idx} className="bg-white/5 backdrop-blur-sm border-white/10 hover:border-pink-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/5">
                          <CardContent className="p-5">
                            <div className="flex items-start justify-between mb-3">
                              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center">
                                <Award className="w-4 h-4 text-pink-400" />
                              </div>
                              <Badge className="bg-white/5 text-slate-400 border-white/10 text-[10px]">{bonus?.format ?? 'Digital'}</Badge>
                            </div>
                            <h4 className="text-sm font-semibold text-white mb-2 leading-snug">{bonus?.name ?? 'Bonus'}</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">{bonus?.benefit ?? ''}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  {/* One-Time Offer */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <DollarSign className="w-5 h-5 text-amber-400" />
                      <h3 className="text-lg font-semibold text-white">One-Time Offer (OTO)</h3>
                    </div>
                    <Card className="bg-gradient-to-br from-amber-500/5 to-purple-500/5 backdrop-blur-sm border-amber-500/20">
                      <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                          <div className="flex-1">
                            <h4 className="text-lg font-bold text-white mb-1">{displayData?.oto?.name ?? 'Premium Package'}</h4>
                            <p className="text-sm text-slate-400">{displayData?.oto?.description ?? ''}</p>
                          </div>
                          <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white px-5 py-3 rounded-xl text-center shadow-lg shadow-amber-500/25 shrink-0">
                            <div className="text-2xl font-bold">${displayData?.oto?.price ?? 0}</div>
                            <div className="text-[10px] text-amber-200 uppercase tracking-wide">One-Time</div>
                          </div>
                        </div>

                        {Array.isArray(displayData?.oto?.deliverables) && displayData.oto.deliverables.length > 0 && (
                          <div className="mt-4">
                            <p className="text-xs font-medium text-slate-400 mb-3">What&apos;s Included:</p>
                            <div className="space-y-2">
                              {displayData.oto.deliverables.map((item, idx) => (
                                <div key={idx} className="flex items-start gap-2.5">
                                  <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                  <span className="text-sm text-slate-300">{item}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  <Separator className="bg-white/10" />

                  {/* Workbook Outline */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Package className="w-5 h-5 text-blue-400" />
                      <h3 className="text-lg font-semibold text-white">Workbook Outline</h3>
                    </div>
                    <div className="space-y-3">
                      {Array.isArray(displayData?.workbook_outline) && displayData.workbook_outline.map((section, idx) => (
                        <Card key={idx} className="bg-white/5 backdrop-blur-sm border-white/10">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-4">
                              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                                <span className="text-xs font-bold text-blue-400">{idx + 1}</span>
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-white mb-1">{section?.section ?? `Section ${idx + 1}`}</h4>
                                <p className="text-xs text-slate-400 leading-relaxed">{section?.description ?? ''}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Tab: Cover Image */}
                <TabsContent value="cover" className="space-y-6">
                  <div className="max-w-2xl mx-auto">
                    <Card className="bg-white/5 backdrop-blur-sm border-white/10">
                      <CardHeader className="text-center pb-3">
                        <CardTitle className="text-base text-purple-300 flex items-center justify-center gap-2">
                          <ImageIcon className="w-4 h-4" />
                          AI-Generated Cover Image
                        </CardTitle>
                        <CardDescription className="text-slate-500 text-xs">Generated with DALL-E 3</CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-col items-center gap-5 pb-6">
                        {displayImage ? (
                          <>
                            <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 p-4 rounded-2xl border border-white/10 shadow-2xl shadow-purple-500/10">
                              <img
                                src={displayImage}
                                alt={displayData?.ebook_title ?? 'Ebook cover'}
                                className="max-w-full max-h-[500px] rounded-xl object-contain"
                              />
                            </div>
                            <a
                              href={displayImage}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white rounded-lg text-sm font-medium transition-all duration-300 shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30"
                            >
                              <Download className="w-4 h-4" />
                              Download Cover Image
                            </a>
                          </>
                        ) : (
                          <div className="w-full max-w-[350px] aspect-[3/4] bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                            <div className="text-center p-8">
                              <ImageIcon className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                              <p className="text-sm text-slate-500 mb-1">No cover image available</p>
                              <p className="text-xs text-slate-600">The AI cover will appear here after generation</p>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </main>

        {/* Agent Info Footer */}
        <footer className="border-t border-white/10 bg-white/5 backdrop-blur-sm mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Bot className="w-4 h-4 text-slate-500" />
                <div className="text-xs text-slate-500">
                  <span className="font-medium text-slate-400">AI Asset Sprint Engine</span>
                  <span className="mx-2 text-slate-700">|</span>
                  <span>GPT-4.1 + DALL-E 3</span>
                  <span className="mx-2 text-slate-700">|</span>
                  <span>Market research, ebook generation, cover design, value packaging</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {activeAgentId ? (
                  <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px] animate-pulse">
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    Processing
                  </Badge>
                ) : (
                  <Badge className="bg-white/5 text-slate-500 border-white/10 text-[10px]">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                    Ready
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  )
}
