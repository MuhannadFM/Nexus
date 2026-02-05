import React, { useState, useRef, useEffect } from 'react';
import { AppState, Message } from '../types';
import { generateStrategicAdvice } from '../services/geminiService';
import { Send, Bot, User, Sparkles } from 'lucide-react';

interface StrategistProps {
    state: AppState;
    addMessage: (msg: Message) => void;
}

const Strategist: React.FC<StrategistProps> = ({ state, addMessage }) => {
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [state.chatHistory]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: Date.now()
        };

        addMessage(userMsg);
        setInput('');
        setIsLoading(true);

        const response = await generateStrategicAdvice(input, state);

        const aiMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'ai',
            content: response,
            timestamp: Date.now()
        };

        addMessage(aiMsg);
        setIsLoading(false);
    };

    return (
        <div className="h-full flex flex-col glass-panel rounded-3xl overflow-hidden max-w-4xl mx-auto">
            {/* Header */}
            <div className="p-4 border-b border-white/5 bg-zinc-900/30 z-10 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/20 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
                        <Bot size={24} />
                    </div>
                    <div>
                        <h2 className="font-bold text-white tracking-wide">AI STRATEGIST</h2>
                        <p className="text-[10px] text-cyan-500/80 font-mono uppercase">Neural Link Active</p>
                    </div>
                </div>
                <Sparkles size={16} className="text-zinc-600" />
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {state.chatHistory.map((msg) => (
                    <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${
                            msg.role === 'ai' 
                            ? 'bg-zinc-900 border-cyan-500/30 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.1)]' 
                            : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                        }`}>
                            {msg.role === 'ai' ? <Bot size={16} /> : <User size={16} />}
                        </div>
                        <div className={`max-w-[80%] p-5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-lg backdrop-blur-sm border ${
                            msg.role === 'ai' 
                            ? 'bg-zinc-900/60 text-zinc-100 rounded-tl-none border-white/5' 
                            : 'bg-cyan-600/20 text-white rounded-tr-none border-cyan-500/20'
                        }`}>
                            {msg.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex gap-4 animate-pulse">
                         <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
                            <Bot size={16} />
                        </div>
                        <div className="bg-zinc-900/40 p-4 rounded-2xl rounded-tl-none border border-white/5 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce delay-75"></span>
                            <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce delay-150"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-zinc-900/40 border-t border-white/5 backdrop-blur-md">
                <form onSubmit={handleSend} className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Input command or query..."
                        className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl pl-5 pr-14 py-4 text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 focus:shadow-[0_0_20px_rgba(34,211,238,0.1)] transition-all font-medium"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 top-2 p-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 rounded-lg transition-all shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                    >
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Strategist;