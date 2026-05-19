import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { ShoppingItem } from '../lib/supabase';
import { Plus, Trash2, CheckCircle, Circle, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTrial } from '../hooks/useTrial';
import { UpgradeModal } from './UpgradeModal';
import { detectFoodItem } from '../lib/gemini';

export function ShoppingList() {
  const { user } = useAuth();
  const { trialStatus } = useTrial();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedCategory, setDetectedCategory] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  useEffect(() => {
    if (user) {
      loadItems();
    }
  }, [user]);

  const loadItems = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('shopping_items')
      .select('*')
      .eq('user_id', user.id)
      .order('checked', { ascending: true })
      .order('created_at', { ascending: false });

    if (data) {
      setItems(data);
    }
    setIsLoading(false);
  };

  const addItem = async () => {
    if (!newItemName.trim() || !user || isDetecting) return;

    if (!trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const itemName = newItemName.trim();
    setNewItemName('');
    setIsDetecting(true);
    setDetectedCategory(null);

    try {
      const detection = await detectFoodItem(itemName);
      const finalName = detection.itemName;
      const category = detection.category;

      setDetectedCategory(category);

      const optimisticItem: ShoppingItem = {
        id: 'temp-' + Date.now(),
        user_id: user.id,
        name: finalName,
        category: category,
        checked: false,
        position: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setItems([optimisticItem, ...items]);

      const { data } = await supabase
        .from('shopping_items')
        .insert({
          user_id: user.id,
          name: finalName,
          category: category,
          checked: false,
          position: 0,
        })
        .select()
        .single();

      if (data) {
        setItems(current =>
          current.map(item => item.id === optimisticItem.id ? data : item)
        );
      }

      setTimeout(() => setDetectedCategory(null), 2000);
    } catch (error) {
      console.error('Failed to add item:', error);
    } finally {
      setIsDetecting(false);
    }
  };

  const toggleItem = async (item: ShoppingItem) => {
    if (!trialStatus.hasAccess) {
      setShowUpgradeModal(true);
      return;
    }

    const newCheckedState = !item.checked;

    setItems(current => {
      const updated = current.map(i =>
        i.id === item.id ? { ...i, checked: newCheckedState } : i
      );
      return updated.sort((a, b) => {
        if (a.checked === b.checked) return 0;
        return a.checked ? 1 : -1;
      });
    });

    await supabase
      .from('shopping_items')
      .update({ checked: newCheckedState })
      .eq('id', item.id);
  };

  const deleteItem = async (itemId: string) => {
    setItems(current => current.filter(item => item.id !== itemId));

    await supabase
      .from('shopping_items')
      .delete()
      .eq('id', itemId);
  };

  const uncheckedItems = items.filter(item => !item.checked);
  const checkedItems = items.filter(item => item.checked);
  const sortedItems = [...uncheckedItems, ...checkedItems];

  if (isLoading) {
    return (
      <div className="glass-panel p-8 rounded-3xl text-center glow-soft">
        <div className="text-white/70 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass-panel p-4 rounded-3xl glow-soft">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addItem()}
            placeholder="🛒 Add shopping item..."
            disabled={isDetecting}
            className="flex-1 bg-transparent text-white placeholder-white/60 outline-none text-lg disabled:opacity-50"
          />
          <button
            onClick={addItem}
            disabled={isDetecting || !newItemName.trim()}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-button transition-transform hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isDetecting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Plus className="w-6 h-6 text-white" strokeWidth={3} />
            )}
          </button>
        </div>
        {isDetecting && (
          <div className="mt-2 flex items-center gap-2 text-white/70 text-sm">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Detecting food item...</span>
          </div>
        )}
        {detectedCategory && (
          <div className="mt-2 flex items-center gap-2 text-green-400 text-sm">
            <Sparkles className="w-4 h-4" />
            <span>Added to {detectedCategory}</span>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {sortedItems.length === 0 ? (
          <div className="glass-panel p-8 rounded-3xl text-center glow-soft">
            <div className="text-white/70 text-lg">Your shopping list is empty</div>
          </div>
        ) : (
          sortedItems.map((item) => (
            <div
              key={item.id}
              className="glass-panel p-5 rounded-3xl flex items-center gap-4 glow-soft animate-slide-in transition-all"
            >
              <button
                onClick={() => toggleItem(item)}
                className="flex-shrink-0 transition-all"
              >
                {item.checked ? (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-check">
                    <CheckCircle className="w-6 h-6 text-white" strokeWidth={2.5} />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full border-2 border-white/60 flex items-center justify-center hover:border-white transition-colors">
                    <Circle className="w-6 h-6 text-white/60" strokeWidth={2} />
                  </div>
                )}
              </button>

              <div className="flex-1">
                <p
                  className={`text-lg transition-all ${
                    item.checked
                      ? 'text-white/40 line-through'
                      : 'text-white'
                  }`}
                >
                  {item.name}
                </p>
                {item.category && item.category !== 'Other' && (
                  <span className="inline-block mt-1 px-2 py-0.5 text-xs rounded-full bg-white/10 text-white/70">
                    {item.category}
                  </span>
                )}
              </div>

              <button
                onClick={() => deleteItem(item.id)}
                className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 hover:bg-red-500/20 flex items-center justify-center transition-colors"
              >
                <Trash2 className="w-5 h-5 text-white/60 hover:text-red-400" strokeWidth={2} />
              </button>
            </div>
          ))
        )}
      </div>

      {checkedItems.length > 0 && uncheckedItems.length > 0 && (
        <div className="text-center pt-2">
          <div className="inline-block px-4 py-2 rounded-full glass-panel">
            <span className="text-white/60 text-sm">
              {checkedItems.length} completed
            </span>
          </div>
        </div>
      )}

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </div>
  );
}
