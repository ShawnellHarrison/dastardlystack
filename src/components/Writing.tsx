import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { WritingPage } from '../lib/supabase';
import { Plus, Trash2, Sparkles, RefreshCw, Type, Check, Expand, Minimize, ShoppingCart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTrial } from '../hooks/useTrial';
import { UpgradeModal } from './UpgradeModal';
import { summarizeText, rewriteText, continueWriting, fixGrammar, expandText, simplifyText, extractFoodItems, type ExtractedFoodItem } from '../lib/gemini';

export function Writing() {
  const { user } = useAuth();
  const { trialStatus } = useTrial();
  const [pages, setPages] = useState<WritingPage[]>([]);
  const [currentPageId, setCurrentPageId] = useState<string | null>(null);
  const [currentContent, setCurrentContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [saveTimeout, setSaveTimeout] = useState<number | null>(null);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [showRewriteMenu, setShowRewriteMenu] = useState(false);
  const [detectedFoodItems, setDetectedFoodItems] = useState<ExtractedFoodItem[]>([]);
  const [isScanningFood, setIsScanningFood] = useState(false);
  const [addingItems, setAddingItems] = useState<Set<string>>(new Set());
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editingPageTitle, setEditingPageTitle] = useState('');

  useEffect(() => {
    if (user) {
      loadPages();
    }
  }, [user]);

  const loadPages = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('writing_pages')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (data && data.length > 0) {
      setPages(data);
      setCurrentPageId(data[0].id);
      setCurrentContent(data[0].content);
    } else {
      await createFirstPage();
    }
    setIsLoading(false);
  };

  const createFirstPage = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('writing_pages')
      .insert({
        user_id: user.id,
        title: 'Page 1',
        content: '',
        position: 0,
      })
      .select()
      .single();

    if (data) {
      setPages([data]);
      setCurrentPageId(data.id);
      setCurrentContent(data.content);
    }
  };

  const createNewPage = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('writing_pages')
      .insert({
        user_id: user.id,
        title: 'Untitled',
        content: '',
        position: pages.length,
      })
      .select()
      .single();

    if (data) {
      setPages([...pages, data]);
      setCurrentPageId(data.id);
      setCurrentContent(data.content);
      setEditingPageId(data.id);
      setEditingPageTitle('Untitled');
    }
  };

  const switchPage = (page: WritingPage) => {
    if (currentPageId === page.id) return;
    setCurrentPageId(page.id);
    setCurrentContent(page.content);
  };

  const saveContent = useCallback(async (pageId: string, content: string) => {
    await supabase
      .from('writing_pages')
      .update({ content })
      .eq('id', pageId);

    setPages(current =>
      current.map(page =>
        page.id === pageId ? { ...page, content } : page
      )
    );
  }, []);

  const handleContentChange = (newContent: string) => {
    if (!trialStatus.hasAccess && newContent !== currentContent) {
      setShowUpgradeModal(true);
      return;
    }

    setCurrentContent(newContent);

    if (saveTimeout) {
      clearTimeout(saveTimeout);
    }

    if (currentPageId) {
      const timeout = window.setTimeout(() => {
        saveContent(currentPageId, newContent);
      }, 500);
      setSaveTimeout(timeout);
    }
  };

  const deletePage = async (pageId: string) => {
    if (pages.length <= 1) return;

    const pageIndex = pages.findIndex(p => p.id === pageId);
    const newPages = pages.filter(p => p.id !== pageId);
    setPages(newPages);

    if (currentPageId === pageId) {
      const newCurrentPage = newPages[Math.max(0, pageIndex - 1)];
      setCurrentPageId(newCurrentPage.id);
      setCurrentContent(newCurrentPage.content);
    }

    await supabase
      .from('writing_pages')
      .delete()
      .eq('id', pageId);
  };

  const startEditingTitle = (page: WritingPage) => {
    setEditingPageId(page.id);
    setEditingPageTitle(page.title);
  };

  const savePageTitle = async (pageId: string) => {
    const newTitle = editingPageTitle.trim() || 'Untitled';

    setPages(pages.map(p =>
      p.id === pageId ? { ...p, title: newTitle } : p
    ));

    setEditingPageId(null);

    await supabase
      .from('writing_pages')
      .update({ title: newTitle })
      .eq('id', pageId);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent, pageId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      savePageTitle(pageId);
    } else if (e.key === 'Escape') {
      setEditingPageId(null);
    }
  };

  const handleAiAction = async (action: () => Promise<string>) => {
    if (!currentContent.trim() || isAiProcessing) return;

    setIsAiProcessing(true);
    try {
      const result = await action();
      handleContentChange(result);
    } catch (error) {
      console.error('AI action failed:', error);
    } finally {
      setIsAiProcessing(false);
      setShowRewriteMenu(false);
    }
  };

  const handleSummarize = () => handleAiAction(() => summarizeText(currentContent));
  const handleContinue = () => handleAiAction(() => continueWriting(currentContent).then(continuation => currentContent + '\n\n' + continuation));
  const handleFixGrammar = () => handleAiAction(() => fixGrammar(currentContent));
  const handleExpand = () => handleAiAction(() => expandText(currentContent));
  const handleSimplify = () => handleAiAction(() => simplifyText(currentContent));
  const handleRewrite = (tone: 'formal' | 'casual' | 'creative' | 'professional') =>
    handleAiAction(() => rewriteText(currentContent, tone));

  const scanForFoodItems = async () => {
    if (!currentContent.trim() || isScanningFood) return;

    setIsScanningFood(true);
    try {
      const items = await extractFoodItems(currentContent);
      setDetectedFoodItems(items);
    } catch (error) {
      console.error('Failed to scan for food items:', error);
    } finally {
      setIsScanningFood(false);
    }
  };

  const addToShoppingList = async (item: ExtractedFoodItem) => {
    if (!user) return;

    setAddingItems(prev => new Set(prev).add(item.name));

    try {
      await supabase
        .from('shopping_items')
        .insert({
          user_id: user.id,
          item_name: item.name,
          category: item.category,
          is_bought: false
        });

      setDetectedFoodItems(prev => prev.filter(i => i.name !== item.name));
    } catch (error) {
      console.error('Failed to add item to shopping list:', error);
    } finally {
      setAddingItems(prev => {
        const next = new Set(prev);
        next.delete(item.name);
        return next;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="glass-panel p-8 rounded-3xl text-center glow-soft">
        <div className="text-white/70 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass-panel p-5 rounded-3xl glow-soft">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-medium text-lg">Pages</h3>
          <button
            onClick={createNewPage}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 text-white text-sm font-medium glow-button transition-transform hover:scale-105 active:scale-95"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            New Page
          </button>
        </div>

        <div className="flex gap-2 flex-wrap">
          {pages.map((page) => (
            <div
              key={page.id}
              className={`relative group flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                currentPageId === page.id
                  ? 'bg-white/20 border-2 border-white/60 glow-soft'
                  : 'bg-white/10 border-2 border-white/20 hover:border-white/40'
              } ${editingPageId === page.id ? '' : 'cursor-pointer'}`}
              onClick={() => editingPageId !== page.id && switchPage(page)}
            >
              {editingPageId === page.id ? (
                <input
                  type="text"
                  value={editingPageTitle}
                  onChange={(e) => setEditingPageTitle(e.target.value)}
                  onBlur={() => savePageTitle(page.id)}
                  onKeyDown={(e) => handleTitleKeyDown(e, page.id)}
                  onClick={(e) => e.stopPropagation()}
                  onFocus={(e) => e.target.select()}
                  autoFocus
                  className="bg-transparent text-white text-sm outline-none w-28 min-w-[80px]"
                  placeholder="Page name..."
                />
              ) : (
                <span
                  className="text-white text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    startEditingTitle(page);
                  }}
                  title="Click to rename"
                >
                  {page.title}
                </span>
              )}
              {pages.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePage(page.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-red-500/20 hover:bg-red-500/40 flex items-center justify-center"
                >
                  <Trash2 className="w-3 h-3 text-white" strokeWidth={2} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel p-6 rounded-3xl glow-soft">
        <textarea
          value={currentContent}
          onChange={(e) => handleContentChange(e.target.value)}
          placeholder="Start writing your thoughts..."
          className="w-full h-96 bg-transparent text-white placeholder-white/50 outline-none text-lg resize-none leading-relaxed"
        />

        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white/60 text-sm mr-2">AI Tools:</span>

            <button
              onClick={handleSummarize}
              disabled={!currentContent.trim() || isAiProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-br from-blue-400/20 to-cyan-400/20 border border-blue-400/30 text-white text-sm font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
              Summarize
            </button>

            <button
              onClick={handleContinue}
              disabled={!currentContent.trim() || isAiProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-br from-purple-400/20 to-pink-400/20 border border-purple-400/30 text-white text-sm font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Type className="w-3.5 h-3.5" strokeWidth={2} />
              Continue
            </button>

            <div className="relative">
              <button
                onClick={() => setShowRewriteMenu(!showRewriteMenu)}
                disabled={!currentContent.trim() || isAiProcessing}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-br from-green-400/20 to-emerald-400/20 border border-green-400/30 text-white text-sm font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />
                Rewrite
              </button>

              {showRewriteMenu && (
                <div className="absolute bottom-full mb-2 left-0 glass-panel p-2 rounded-2xl border border-white/20 z-10">
                  <div className="flex flex-col gap-1 min-w-[120px]">
                    <button
                      onClick={() => handleRewrite('formal')}
                      className="px-3 py-1.5 text-white text-sm hover:bg-white/10 rounded-lg transition-colors text-left"
                    >
                      Formal
                    </button>
                    <button
                      onClick={() => handleRewrite('casual')}
                      className="px-3 py-1.5 text-white text-sm hover:bg-white/10 rounded-lg transition-colors text-left"
                    >
                      Casual
                    </button>
                    <button
                      onClick={() => handleRewrite('creative')}
                      className="px-3 py-1.5 text-white text-sm hover:bg-white/10 rounded-lg transition-colors text-left"
                    >
                      Creative
                    </button>
                    <button
                      onClick={() => handleRewrite('professional')}
                      className="px-3 py-1.5 text-white text-sm hover:bg-white/10 rounded-lg transition-colors text-left"
                    >
                      Professional
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleFixGrammar}
              disabled={!currentContent.trim() || isAiProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-br from-orange-400/20 to-red-400/20 border border-orange-400/30 text-white text-sm font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={2} />
              Fix Grammar
            </button>

            <button
              onClick={handleExpand}
              disabled={!currentContent.trim() || isAiProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-br from-yellow-400/20 to-amber-400/20 border border-yellow-400/30 text-white text-sm font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Expand className="w-3.5 h-3.5" strokeWidth={2} />
              Expand
            </button>

            <button
              onClick={handleSimplify}
              disabled={!currentContent.trim() || isAiProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-br from-indigo-400/20 to-violet-400/20 border border-indigo-400/30 text-white text-sm font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Minimize className="w-3.5 h-3.5" strokeWidth={2} />
              Simplify
            </button>

            <button
              onClick={scanForFoodItems}
              disabled={!currentContent.trim() || isScanningFood}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-br from-teal-400/20 to-cyan-400/20 border border-teal-400/30 text-white text-sm font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <ShoppingCart className="w-3.5 h-3.5" strokeWidth={2} />
              {isScanningFood ? 'Scanning...' : 'Find Food Items'}
            </button>

            {isAiProcessing && (
              <div className="flex items-center gap-2 px-3 py-1.5">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="text-white/70 text-sm">Processing...</span>
              </div>
            )}
          </div>
        </div>

        {detectedFoodItems.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <h4 className="text-white font-medium mb-3 text-sm">Detected Food Items:</h4>
            <div className="flex flex-wrap gap-2">
              {detectedFoodItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 rounded-full glass-panel border border-teal-400/30"
                >
                  <span className="text-white text-sm">{item.name}</span>
                  <span className="text-white/50 text-xs">({item.category})</span>
                  <button
                    onClick={() => addToShoppingList(item)}
                    disabled={addingItems.has(item.name)}
                    className="ml-1 flex items-center gap-1 px-2 py-1 rounded-full bg-gradient-to-br from-teal-400/40 to-cyan-400/40 text-white text-xs font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {addingItems.has(item.name) ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" strokeWidth={2.5} />
                        Add to List
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="text-center">
        <div className="inline-block px-4 py-2 rounded-full glass-panel">
          <span className="text-white/60 text-sm">
            Auto-saved to cloud
          </span>
        </div>
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </div>
  );
}
