import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export type TodoCategory = 'client' | 'company' | 'personal';

export interface Todo {
  id: string;
  text: string;
  category: TodoCategory;
  completed: boolean;
  createdAt: number;
}

const STORAGE_KEY = 'todos';

const categoryLabels: Record<TodoCategory, string> = {
  client: '客先',
  company: '弊社',
  personal: '身近',
};

const categoryColors: Record<TodoCategory, string> = {
  client: 'bg-blue-500',
  company: 'bg-green-500',
  personal: 'bg-purple-500',
};

export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TodoCategory>('client');
  const [activeTab, setActiveTab] = useState<'all' | TodoCategory>('all');

  // ローカルストレージからTODOを読み込む
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setTodos(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse todos from localStorage', e);
      }
    }
  }, []);

  // TODOが変更されたらローカルストレージに保存
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (!newTodoText.trim()) return;

    const newTodo: Todo = {
      id: Date.now().toString(),
      text: newTodoText,
      category: selectedCategory,
      completed: false,
      createdAt: Date.now(),
    };

    setTodos([newTodo, ...todos]);
    setNewTodoText('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  const filteredTodos = activeTab === 'all' 
    ? todos 
    : todos.filter(todo => todo.category === activeTab);

  const getCategoryStats = (category: TodoCategory) => {
    const categoryTodos = todos.filter(t => t.category === category);
    const completed = categoryTodos.filter(t => t.completed).length;
    return { total: categoryTodos.length, completed };
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">TODO管理</h1>

        {/* 新規TODO追加 */}
        <Card className="p-6 mb-8">
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                type="text"
                placeholder="新しいTODOを入力..."
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button onClick={addTodo}>
                <Plus className="w-4 h-4 mr-2" />
                追加
              </Button>
            </div>
            
            <div className="flex gap-2">
              {(Object.keys(categoryLabels) as TodoCategory[]).map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {categoryLabels[category]}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* カテゴリ別統計 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {(Object.keys(categoryLabels) as TodoCategory[]).map((category) => {
            const stats = getCategoryStats(category);
            return (
              <Card key={category} className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-3 h-3 rounded-full ${categoryColors[category]}`} />
                      <h3 className="font-semibold text-gray-900">{categoryLabels[category]}</h3>
                    </div>
                    <p className="text-sm text-gray-600">
                      {stats.completed} / {stats.total} 完了
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* TODOリスト */}
        <Card className="p-6">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'all' | TodoCategory)}>
            <TabsList className="mb-6">
              <TabsTrigger value="all">すべて</TabsTrigger>
              <TabsTrigger value="client">客先</TabsTrigger>
              <TabsTrigger value="company">弊社</TabsTrigger>
              <TabsTrigger value="personal">身近</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-0">
              {filteredTodos.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  TODOがありません
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredTodos.map((todo) => (
                    <div
                      key={todo.id}
                      className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                    >
                      <button
                        onClick={() => toggleTodo(todo.id)}
                        className="flex-shrink-0"
                      >
                        {todo.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400" />
                        )}
                      </button>

                      <div className="flex-1">
                        <p className={`${todo.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                          {todo.text}
                        </p>
                      </div>

                      <Badge variant="secondary" className="flex-shrink-0">
                        {categoryLabels[todo.category]}
                      </Badge>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteTodo(todo.id)}
                        className="flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4 text-gray-500" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
