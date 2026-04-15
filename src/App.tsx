import { useState } from 'react';
import type { TabType } from './components/layout/BottomNav';
import { BottomNav } from './components/layout/BottomNav';
import { Dashboard } from './pages/Dashboard';
import { CalendarView } from './pages/CalendarView';
import { Stats } from './pages/Stats';
import { Settings } from './pages/Settings';
import { HealthCard } from './pages/HealthCard';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');

  // 根据当前 activeTab 渲染不同页面
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Dashboard />;
      case 'calendar':
        return <CalendarView />;
      case 'stats':
        return <Stats />;
      case 'health-card':
        return <HealthCard onBack={() => setActiveTab('settings')} />;
      case 'settings':
        return <Settings onOpenHealthCard={() => setActiveTab('health-card')} />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center overflow-hidden">
      {/* 限制最大宽度，模拟移动端 App 视图，防反光高光 */}
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col overflow-hidden">

        {/* 顶部流海/Header */}
        <header className="px-6 py-4 flex items-center justify-between z-10 bg-white/80 backdrop-blur-xl border-b border-gray-100/50">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary-500 to-primary-700 bg-clip-text text-transparent">
              如期
            </h1>
            <span className="text-[10px] font-medium px-2 py-0.5 bg-primary-50 text-primary-600 rounded-full">Pro</span>
          </div>
          <button className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors">
            <span className="text-gray-600 text-sm font-medium">U</span>
          </button>
        </header>

        {/* 主内容区（可滚动） */}
        <main className="flex-1 overflow-y-auto no-scrollbar relative">
          <div className="px-6 py-6 h-full">
            {renderContent()}
          </div>
        </main>

        {/* 底部导航 */}
        <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
      </div>
    </div>
  );
}

export default App;
