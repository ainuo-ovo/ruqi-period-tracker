import { useState } from 'react';
import { Settings as SettingsIcon, Database, ChevronRight, AlertTriangle, FileHeart } from 'lucide-react';
import { usePeriodData } from '../hooks/usePeriodData';

interface SettingsProps {
    onOpenHealthCard: () => void;
}

export function Settings({ onOpenHealthCard }: SettingsProps) {
    const { settings, actions } = usePeriodData();
    const [showClearConfirm, setShowClearConfirm] = useState(false);

    const handleCycleLengthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        actions.updateSettings({ cycleLength: parseInt(e.target.value) });
    };

    const handlePeriodLengthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        actions.updateSettings({ periodLength: parseInt(e.target.value) });
    };

    const currentVersion = "1.0.0 (Beta)";

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 h-full flex flex-col gap-6">

            {/* 头部标题区 */}
            <div className="flex items-center gap-3 px-2">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <SettingsIcon className="text-gray-600" size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-800">设置</h2>
            </div>

            {/* 健康卡快捷入口 */}
            <div className="bg-white rounded-3xl p-1 shadow-sm border border-gray-100 mt-2">
                <button
                    onClick={onOpenHealthCard}
                    className="w-full p-4 px-5 flex items-center justify-between text-left hover:bg-gray-50/50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center text-primary-500 shadow-sm border border-primary-200/50">
                            <FileHeart size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">生成健康卡</h3>
                            <p className="text-xs text-gray-400 mt-0.5">面向医生的就诊摘要</p>
                        </div>
                    </div>
                    <ChevronRight size={20} className="text-gray-300" />
                </button>
            </div>

            {/* 参数配置区块 */}
            <div className="bg-white rounded-3xl p-1 shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 px-5 border-b border-gray-50 flex items-center justify-between">
                    <div>
                        <h3 className="font-medium text-gray-800">生理周期长度</h3>
                        <p className="text-xs text-gray-400 mt-0.5">你的平均两次生理期之间的天数</p>
                    </div>
                    <select
                        value={settings.cycleLength}
                        onChange={handleCycleLengthChange}
                        className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-xl focus:ring-gray-400 focus:border-gray-400 block p-2.5 outline-none font-medium text-center"
                    >
                        {Array.from({ length: 25 }, (_, i) => i + 21).map(day => (
                            <option key={`cycle_${day}`} value={day}>{day} 天</option>
                        ))}
                    </select>
                </div>

                <div className="p-4 px-5 flex items-center justify-between">
                    <div>
                        <h3 className="font-medium text-gray-800">经期持续天数</h3>
                        <p className="text-xs text-gray-400 mt-0.5">你平均每次生理期的天数</p>
                    </div>
                    <select
                        value={settings.periodLength}
                        onChange={handlePeriodLengthChange}
                        className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-xl focus:ring-gray-400 focus:border-gray-400 block p-2.5 outline-none font-medium text-center"
                    >
                        {Array.from({ length: 11 }, (_, i) => i + 2).map(day => (
                            <option key={`period_${day}`} value={day}>{day} 天</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* 危险操作区 */}
            <div className="bg-white rounded-3xl p-1 shadow-sm border border-gray-100 overflow-hidden mt-2">
                {!showClearConfirm ? (
                    <button
                        onClick={() => setShowClearConfirm(true)}
                        className="w-full p-4 px-5 flex items-center justify-between text-left hover:bg-red-50/50 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                                <Database size={16} />
                            </div>
                            <div>
                                <h3 className="font-medium text-gray-800">清除所有数据</h3>
                                <p className="text-xs text-gray-400 mt-0.5">将清空保存在本机的记录</p>
                            </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-300" />
                    </button>
                ) : (
                    <div className="p-5 bg-red-50 border-red-100 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-start gap-3 text-red-800 mb-4">
                            <AlertTriangle size={20} className="shrink-0 mt-0.5" />
                            <p className="text-sm font-medium">确认清除所有记录吗？此操作无法撤销。数据仅保存在你的本地浏览器中。</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowClearConfirm(false)}
                                className="flex-1 py-2 rounded-xl bg-white border border-red-200 text-red-600 font-medium text-sm"
                            >
                                取消
                            </button>
                            <button
                                onClick={() => {
                                    actions.clearAllData();
                                    setShowClearConfirm(false);
                                }}
                                className="flex-1 py-2 rounded-xl bg-red-500 text-white font-medium text-sm shadow-sm"
                            >
                                确认清除
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* 版权信息 */}
            <div className="text-center mt-auto pb-4">
                <p className="text-xs text-gray-400">如期 v{currentVersion}</p>
                <p className="text-[10px] text-gray-300 mt-1">数据加密存储于本地设备</p>
            </div>

        </div>
    );
}
