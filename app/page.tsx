'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

interface Task {
  id: string
  description: string
  status: 'pending' | 'in-progress' | 'completed' | 'failed'
  result?: string
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'system',
      content: 'AI Agent initialized. I can help you with tasks, answer questions, and solve problems.',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [tasks, setTasks] = useState<Task[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const processTask = async (userMessage: string): Promise<string> => {
    const taskId = Date.now().toString()

    const newTask: Task = {
      id: taskId,
      description: userMessage,
      status: 'in-progress'
    }

    setTasks(prev => [...prev, newTask])

    await new Promise(resolve => setTimeout(resolve, 1000))

    let response = ''

    if (userMessage.toLowerCase().includes('calculate') || userMessage.toLowerCase().includes('math')) {
      try {
        const match = userMessage.match(/(\d+)\s*[\+\-\*\/]\s*(\d+)/)
        if (match) {
          const num1 = parseInt(match[1])
          const num2 = parseInt(match[2])
          const operator = userMessage.match(/[\+\-\*\/]/)?.[0]

          let result = 0
          switch(operator) {
            case '+': result = num1 + num2; break
            case '-': result = num1 - num2; break
            case '*': result = num1 * num2; break
            case '/': result = num1 / num2; break
          }

          response = `I've calculated the result: ${num1} ${operator} ${num2} = ${result}`
        } else {
          response = "I can help with basic calculations. Try something like '25 + 17' or '100 * 5'."
        }
      } catch (error) {
        response = "I encountered an error processing that calculation."
      }
    } else if (userMessage.toLowerCase().includes('analyze') || userMessage.toLowerCase().includes('think')) {
      response = `I've analyzed your request: "${userMessage}". Based on my reasoning, I recommend breaking this down into smaller steps and approaching it systematically. I can help you with research, data analysis, problem-solving, and task automation.`
    } else if (userMessage.toLowerCase().includes('create') || userMessage.toLowerCase().includes('generate')) {
      response = `I'm working on creating what you've requested. As an AI agent, I can help generate content, create plans, design solutions, and automate workflows. Your request "${userMessage}" has been processed.`
    } else if (userMessage.toLowerCase().includes('search') || userMessage.toLowerCase().includes('find')) {
      response = `I'm searching for information related to: "${userMessage}". As an autonomous agent, I can help you find information, research topics, and gather data across various domains.`
    } else if (userMessage.toLowerCase().includes('help') || userMessage.toLowerCase().includes('what can you do')) {
      response = `I'm an AI Agent capable of:
• Analyzing and solving problems
• Performing calculations and data processing
• Creating and generating content
• Researching and finding information
• Breaking down complex tasks
• Automating workflows
• Providing intelligent recommendations

Just tell me what you need help with!`
    } else {
      response = `I've processed your request: "${userMessage}". As an intelligent agent, I'm designed to understand context, reason through problems, and provide helpful solutions. I'm here to assist with a wide variety of tasks. How can I help you further?`
    }

    setTasks(prev =>
      prev.map(task =>
        task.id === taskId
          ? { ...task, status: 'completed', result: response }
          : task
      )
    )

    return response
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isProcessing) return

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsProcessing(true)

    try {
      const response = await processTask(input)

      const assistantMessage: Message = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: 'I encountered an error processing your request. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-6xl mx-auto h-screen flex flex-col">
        <header className="py-6 text-center">
          <h1 className="text-4xl font-bold text-white mb-2">🤖 AI Agent</h1>
          <p className="text-purple-200">Autonomous Intelligent Assistant</p>
        </header>

        <div className="flex-1 flex gap-4 overflow-hidden">
          <div className="flex-1 bg-white/10 backdrop-blur-lg rounded-lg shadow-2xl flex flex-col">
            <div className="p-4 border-b border-white/20">
              <h2 className="text-xl font-semibold text-white">Conversation</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      message.role === 'user'
                        ? 'bg-purple-600 text-white'
                        : message.role === 'system'
                        ? 'bg-blue-600/50 text-white'
                        : 'bg-white/20 text-white'
                    }`}
                  >
                    <div className="font-semibold mb-1 text-sm opacity-75">
                      {message.role === 'user' ? 'You' : message.role === 'system' ? 'System' : 'AI Agent'}
                    </div>
                    <div className="whitespace-pre-wrap">{message.content}</div>
                    <div className="text-xs opacity-50 mt-2">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              {isProcessing && (
                <div className="flex justify-start">
                  <div className="bg-white/20 text-white rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      <span>AI Agent is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="p-4 border-t border-white/20">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask the AI Agent anything..."
                  className="flex-1 bg-white/10 text-white placeholder-white/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  disabled={isProcessing}
                />
                <button
                  type="submit"
                  disabled={isProcessing || !input.trim()}
                  className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
                >
                  Send
                </button>
              </div>
            </form>
          </div>

          <div className="w-80 bg-white/10 backdrop-blur-lg rounded-lg shadow-2xl flex flex-col">
            <div className="p-4 border-b border-white/20">
              <h2 className="text-xl font-semibold text-white">Tasks</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {tasks.length === 0 ? (
                <div className="text-white/50 text-center py-8">
                  No tasks yet
                </div>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-white/10 rounded-lg p-3 border border-white/20"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded ${
                          task.status === 'completed'
                            ? 'bg-green-500 text-white'
                            : task.status === 'in-progress'
                            ? 'bg-yellow-500 text-black'
                            : task.status === 'failed'
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-500 text-white'
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>
                    <div className="text-white text-sm">{task.description}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
