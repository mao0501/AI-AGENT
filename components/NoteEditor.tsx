import React, { useState, useEffect } from 'react';
import { Note } from '../types';
import { Button } from './Button';
import { suggestTags, polishContent, summarizeContent } from '../services/geminiService';
import { ArrowLeft, Sparkles, Wand2, FileText, Save, Tag as TagIcon, X } from 'lucide-react';

interface NoteEditorProps {
  initialNote?: Note | null;
  onSave: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  onCancel: () => void;
}

export const NoteEditor: React.FC<NoteEditorProps> = ({ initialNote, onSave, onCancel }) => {
  const [title, setTitle] = useState(initialNote?.title || '');
  const [content, setContent] = useState(initialNote?.content || '');
  const [tags, setTags] = useState<string[]>(initialNote?.tags || []);
  const [newTag, setNewTag] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialNote) {
      setTitle(initialNote.title);
      setContent(initialNote.content);
      setTags(initialNote.tags || []);
    }
  }, [initialNote]);

  const handleAddTag = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = newTag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    setNewTag('');
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSave = () => {
    onSave({
      id: initialNote?.id,
      title: title.trim(),
      content: content.trim(),
      tags
    });
  };

  // AI Actions
  const handleAutoTag = async () => {
    if (!content.trim()) return;
    setIsProcessing(true);
    setAiMessage("Gemini 正在分析内容以生成标签...");
    try {
      const suggested = await suggestTags(content);
      // Merge unique new tags
      const newTags = Array.from(new Set([...tags, ...suggested]));
      setTags(newTags);
      setAiMessage("标签已生成！");
    } catch (error) {
      setAiMessage("生成标签失败，请重试。");
    } finally {
      setIsProcessing(false);
      setTimeout(() => setAiMessage(null), 3000);
    }
  };

  const handlePolish = async () => {
    if (!content.trim()) return;
    setIsProcessing(true);
    setAiMessage("Gemini 正在润色您的文字...");
    try {
      const polished = await polishContent(content);
      setContent(polished);
      setAiMessage("内容已润色！");
    } catch (error) {
      setAiMessage("润色失败，请重试。");
    } finally {
      setIsProcessing(false);
      setTimeout(() => setAiMessage(null), 3000);
    }
  };

  const handleSummarize = async () => {
     if (!content.trim()) return;
    setIsProcessing(true);
    setAiMessage("Gemini 正在生成摘要...");
    try {
      const summary = await summarizeContent(content);
      // Append summary or replace? Let's append for safety in this UX
      setContent(prev => prev + "\n\n--- 🤖 AI 摘要 ---\n" + summary);
      setAiMessage("摘要已添加到底部！");
    } catch (error) {
      setAiMessage("生成摘要失败，请重试。");
    } finally {
      setIsProcessing(false);
      setTimeout(() => setAiMessage(null), 3000);
    }
  }

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 sticky top-0 bg-[#f8fafc] z-10 py-4 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <button 
            onClick={onCancel}
            className="p-2 -ml-2 text-gray-500 hover:bg-white hover:shadow-sm rounded-full transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-bold text-gray-900">
            {initialNote ? '编辑笔记' : '新建笔记'}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={onCancel}>取消</Button>
          <Button variant="primary" icon={<Save className="w-4 h-4" />} onClick={handleSave}>保存</Button>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row">
        
        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col p-6 overflow-y-auto">
          <input
            type="text"
            placeholder="笔记标题..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-3xl font-bold text-gray-900 placeholder-gray-300 border-none focus:ring-0 outline-none w-full mb-6 bg-transparent"
          />
          
          <textarea
            placeholder="开始输入内容..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex-1 w-full resize-none text-gray-700 leading-relaxed placeholder-gray-300 border-none focus:ring-0 outline-none text-lg bg-transparent"
            style={{ minHeight: '300px' }}
          />
        </div>

        {/* Sidebar / Tools Area */}
        <div className="w-full md:w-72 bg-gray-50 border-t md:border-t-0 md:border-l border-gray-200 p-6 flex flex-col gap-6">
          
          {/* AI Tools */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              AI 助手 (Gemini)
            </h3>
            <div className="flex flex-col gap-2">
               <Button 
                variant="secondary" 
                size="sm" 
                className="w-full justify-start text-indigo-600 bg-white border-indigo-100 hover:bg-indigo-50"
                icon={<Sparkles className="w-4 h-4" />}
                onClick={handleAutoTag}
                disabled={isProcessing || !content}
              >
                自动生成标签
              </Button>
              <Button 
                variant="secondary" 
                size="sm" 
                className="w-full justify-start text-emerald-600 bg-white border-emerald-100 hover:bg-emerald-50"
                icon={<Wand2 className="w-4 h-4" />}
                onClick={handlePolish}
                disabled={isProcessing || !content}
              >
                智能润色文案
              </Button>
              <Button 
                variant="secondary" 
                size="sm" 
                className="w-full justify-start text-amber-600 bg-white border-amber-100 hover:bg-amber-50"
                icon={<FileText className="w-4 h-4" />}
                onClick={handleSummarize}
                disabled={isProcessing || !content}
              >
                生成摘要
              </Button>

              {aiMessage && (
                <div className="mt-2 text-xs text-center p-2 bg-blue-50 text-blue-700 rounded-lg animate-fade-in">
                  {aiMessage}
                </div>
              )}
            </div>
          </div>

          <hr className="border-gray-200" />

          {/* Tags Management */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center justify-between">
              标签
              <span className="bg-gray-200 text-gray-600 py-0.5 px-2 rounded-full text-[10px]">{tags.length}</span>
            </h3>
            
            <form onSubmit={handleAddTag} className="mb-3">
              <div className="relative">
                <TagIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="添加标签..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-shadow"
                />
              </div>
            </form>

            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span 
                  key={tag} 
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white border border-gray-200 text-gray-700 shadow-sm group hover:border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
                  onClick={() => removeTag(tag)}
                >
                  {tag}
                  <X className="w-3 h-3 ml-1 text-gray-400 group-hover:text-red-500" />
                </span>
              ))}
              {tags.length === 0 && (
                <p className="text-xs text-gray-400 italic">暂无标签，尝试使用AI自动生成。</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
