import React, { useState, useEffect } from 'react';
import { Note, ViewMode } from './types';
import { NoteCard } from './components/NoteCard';
import { NoteEditor } from './components/NoteEditor';
import { Button } from './components/Button';
import { Plus, Search, BrainCircuit } from 'lucide-react';

const STORAGE_KEY = 'smart_memo_notes';

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Load notes from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse notes", e);
      }
    }
  }, []);

  // Save notes to local storage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const handleSaveNote = (noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const now = Date.now();
    
    if (noteData.id) {
      // Update existing
      setNotes(prev => prev.map(n => 
        n.id === noteData.id 
          ? { ...n, ...noteData, updatedAt: now } 
          : n
      ));
    } else {
      // Create new
      const newNote: Note = {
        id: crypto.randomUUID(),
        title: noteData.title,
        content: noteData.content,
        tags: noteData.tags,
        createdAt: now,
        updatedAt: now
      };
      setNotes(prev => [newNote, ...prev]);
    }
    setViewMode('list');
    setCurrentNote(null);
  };

  const handleDeleteNote = (id: string) => {
    if (window.confirm('确定要删除这条笔记吗？')) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const startEdit = (note: Note) => {
    setCurrentNote(note);
    setViewMode('edit');
  };

  const startCreate = () => {
    setCurrentNote(null);
    setViewMode('create');
  };

  const filteredNotes = notes.filter(note => {
    const query = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query) ||
      note.tags.some(t => t.toLowerCase().includes(query))
    );
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900 font-sans">
      
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setViewMode('list')}>
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-900">SmartMemo</span>
            </div>
            
            <div className="flex items-center">
              <a 
                href="#" 
                className="text-sm font-medium text-gray-500 hover:text-primary-600 transition-colors"
                onClick={(e) => { e.preventDefault(); alert("Made with Gemini API + React + Tailwind"); }}
              >
                About
              </a>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {viewMode === 'list' ? (
          <>
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="搜索笔记..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all shadow-sm"
                />
              </div>
              
              <Button onClick={startCreate} icon={<Plus className="w-5 h-5" />} className="w-full sm:w-auto shadow-md shadow-primary-500/20">
                新建笔记
              </Button>
            </div>

            {/* Notes Grid */}
            {filteredNotes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNotes.map(note => (
                  <NoteCard 
                    key={note.id} 
                    note={note} 
                    onEdit={startEdit} 
                    onDelete={handleDeleteNote} 
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <BrainCircuit className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  {searchQuery ? '未找到相关笔记' : '还没有笔记'}
                </h3>
                <p className="text-gray-500 mb-6">
                  {searchQuery ? '尝试换个关键词搜索' : '点击上方按钮开始记录你的第一个灵感吧！'}
                </p>
                {!searchQuery && (
                   <Button onClick={startCreate} variant="secondary">
                     立即创建
                   </Button>
                )}
              </div>
            )}
          </>
        ) : (
          <NoteEditor 
            initialNote={currentNote} 
            onSave={handleSaveNote} 
            onCancel={() => setViewMode('list')} 
          />
        )}

      </main>
    </div>
  );
}

export default App;
