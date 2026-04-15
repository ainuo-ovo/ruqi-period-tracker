
import { usePeriodData } from '../hooks/usePeriodData';
import { calculateCurrentCycleStatus } from '../utils/date';
import { ArrowLeft, Stethoscope, FileText, FileHeart } from 'lucide-react';

interface HealthCardProps {
    onBack: () => void;
}

export function HealthCard({ onBack }: HealthCardProps) {
    const { records, settings, logs } = usePeriodData();
    const status = calculateCurrentCycleStatus(records, settings);

    // 计算最近的指标汇总
    const logValues = Object.values(logs || {});
    const periodDaysLogs = logValues.filter(l => l.flowAmount !== undefined || l.painLevel !== undefined);
    
    // 痛经分布
    const painLevels = periodDaysLogs.filter(l => l.painLevel !== undefined).map(l => l.painLevel!);
    const avgPain = painLevels.length ? ((painLevels as number[]).reduce((a, b) => a + b, 0) / painLevels.length).toFixed(1) : '无记录';
    
    // 异常天数
    const abnormalDischargeDays = periodDaysLogs.filter(l => l.discharge === 'abnormal').length;
    
    // 熬夜天数
    const sleptLateDays = logValues.filter(l => l.sleptLate === true).length;
    const recordedDaysCount = logValues.length;

    return (
        <div className="absolute inset-0 bg-gray-50 flex flex-col z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
            {/* Header */}
            <header className="px-4 py-4 flex items-center gap-3 z-10 bg-white shadow-sm border-b border-gray-100">
                <button 
                    onClick={onBack}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100"
                >
                    <ArrowLeft size={20} />
                </button>
                <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-800">健康卡</h2>
                    <p className="text-xs text-gray-400">供医生查阅的健康摘录</p>
                </div>
            </header>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                
                {/* 综合状态卡片 */}
                <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute right-[-20%] top-[-20%] w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
                    <Stethoscope size={32} className="mb-4 text-primary-100" />
                    <h3 className="text-sm font-medium text-primary-100 mb-1">当前状况</h3>
                    <div className="text-2xl font-bold mb-4">{status.title}</div>
                    <div className="grid grid-cols-2 gap-4 mt-6 border-t border-white/20 pt-4">
                        <div>
                            <div className="text-primary-200 text-xs mb-1">自设周期</div>
                            <div className="font-semibold">{settings.cycleLength} 天</div>
                        </div>
                        <div>
                            <div className="text-primary-200 text-xs mb-1">记录总数</div>
                            <div className="font-semibold">{records.length} 次</div>
                        </div>
                    </div>
                </div>

                {/* 症状指标汇总 */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <FileHeart className="text-primary-500" size={18} />
                        近期生理指征
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                            <span className="text-gray-500 text-sm">平均痛经指数 (0-3)</span>
                            <span className="font-bold text-gray-800">{avgPain}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                            <span className="text-gray-500 text-sm">白带异常记录</span>
                            <span className="font-bold text-gray-800">{abnormalDischargeDays} 天</span>
                        </div>
                        <div className="flex justify-between items-center pb-1">
                            <span className="text-gray-500 text-sm">含有血块记录</span>
                            <span className="font-bold text-gray-800">{periodDaysLogs.filter(l => l.flowTexture === 'clots').length} 天</span>
                        </div>
                    </div>
                </div>

                {/* 习惯指标汇总 */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <FileText className="text-blue-500" size={18} />
                        日常习惯概览
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                            <span className="text-gray-500 text-sm">记录熬夜比率</span>
                            <span className="font-bold text-gray-800">
                                {recordedDaysCount ? Math.round((sleptLateDays / recordedDaysCount) * 100) : 0}% 
                                <span className="text-xs text-gray-400 font-normal ml-1">({sleptLateDays}/{recordedDaysCount}天)</span>
                            </span>
                        </div>
                        <div className="flex justify-between items-center pb-1">
                            <span className="text-gray-500 text-sm">高糖分摄入记录</span>
                            <span className="font-bold text-gray-800">{logValues.filter(l => l.sugarIntake === 'high').length} 次</span>
                        </div>
                    </div>
                </div>

                <p className="text-center text-xs text-gray-400 mt-6 pb-6">出示此卡片可协助医生了解你的基础生理状况与作息习惯</p>
            </div>
        </div>
    );
}
