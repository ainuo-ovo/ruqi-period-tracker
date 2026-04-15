import { Home, Calendar, Settings, BarChart2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// 简单的类名合并工具
export function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

export type TabType = 'home' | 'calendar' | 'stats' | 'settings' | 'health-card';

interface BottomNavProps {
    activeTab: TabType;
    onChangeTab: (tab: TabType) => void;
}

export function BottomNav({ activeTab, onChangeTab }: BottomNavProps) {
    const tabs = [
        { id: 'home', label: '今天', icon: Home },
        { id: 'calendar', label: '日历', icon: Calendar },
        { id: 'stats', label: '统计', icon: BarChart2 },
        { id: 'settings', label: '我的', icon: Settings },
    ] as const;

    return (
        <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-100 flex justify-around py-2 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] z-50 transition-all duration-300">
            {/* 适配全面屏底部的安全距离 */}
            <div className="w-full flex justify-around pb-safe">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => onChangeTab(tab.id as TabType)}
                            className={cn(
                                "flex flex-col items-center gap-1 p-2 w-16 transition-all duration-200",
                                isActive ? "text-primary-600 translate-y-[-2px]" : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            <div
                                className={cn(
                                    "relative p-1.5 rounded-xl transition-all duration-300",
                                    isActive ? "text-primary-600" : "bg-transparent text-gray-400"
                                )}
                            >
                                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                            </div>
                            <span className={cn(
                                "text-[10px] font-medium transition-all duration-200",
                                isActive ? "font-semibold" : ""
                            )}>
                                {tab.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
