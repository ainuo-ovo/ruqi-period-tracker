import { useMemo } from 'react';
import { Droplet, Check } from 'lucide-react';
import { usePeriodData } from '../hooks/usePeriodData';
import { calculateCurrentCycleStatus, getTodayStr } from '../utils/date';
import { cn } from '../components/layout/BottomNav';
import { DailyLogForm } from '../components/DailyLogComponents';

export function Dashboard() {
    const { records, settings, logs, activeRecord, actions } = usePeriodData();
    const today = getTodayStr();
    const todayLog = logs?.[today];

    // 结合工具函数动态算出现在该显示什么文案
    const status = useMemo(() => {
        return calculateCurrentCycleStatus(records, settings);
    }, [records, settings]);

    const handleMainActionClick = () => {
        if (activeRecord) {
            // 结束当次经期
            actions.endPeriod(activeRecord.id, today);
        } else {
            // 开始新的经期
            actions.startPeriod(today);
        }
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
            {/* 顶部状态卡片 */}
            <section className={cn(
                "rounded-3xl p-6 mb-6 shadow-sm relative overflow-hidden transition-colors duration-500",
                status.isPeriod
                    ? "bg-gradient-to-br from-primary-50 to-white border border-primary-100/50" // 经期中用初阶红色渐变白
                    : "bg-white border border-gray-100" // 正常时的极简白底
            )}>
                {/* 背景装饰图案 */}
                <div className={cn(
                    "absolute -right-6 -top-6 w-32 h-32 rounded-full blur-2xl transition-colors duration-500",
                    status.isPeriod ? "bg-primary-100/50" : "bg-gray-100/60"
                )}></div>
                <div className={cn(
                    "absolute -left-6 -bottom-6 w-24 h-24 rounded-full blur-xl transition-colors duration-500",
                    status.isPeriod ? "bg-primary-200/30" : "bg-gray-50"
                )}></div>

                <div className="relative z-10 flex justify-between items-start">
                    <div>
                        <h2 className={cn(
                            "font-medium mb-1 flex items-center gap-2",
                            status.isPeriod ? "text-primary-800" : "text-gray-500"
                        )}>
                            <span>今天</span>
                        </h2>
                        <div className={cn(
                            "text-4xl font-bold mb-2 mt-4 tracking-tight flex items-center gap-3",
                            status.isPeriod ? "text-primary-600" : "text-gray-800"
                        )}>
                            {status.title}
                        </div>
                        <p className={cn(
                            "text-sm font-medium",
                            status.isPeriod ? "text-primary-600/80" : "text-gray-400"
                        )}>
                            {status.subtitle}
                        </p>
                    </div>

                    {/* 收缩后的启停主操作按钮 */}
                    <button
                        onClick={handleMainActionClick}
                        className={cn(
                            "group relative focus:outline-none shrink-0 w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-sm border group-active:scale-95 transition-all duration-300",
                            status.isPeriod 
                                ? "bg-white border-primary-100 text-primary-500 hover:bg-primary-50" 
                                : "bg-white border-gray-200 text-gray-400 hover:bg-gray-50"
                        )}
                    >
                        {status.isPeriod ? (
                            <Check size={28} className="stroke-[3px]" />
                        ) : (
                            <Droplet size={28} className="fill-current" />
                        )}
                    </button>
                </div>
            </section>

            {/* 详细打卡区 */}
            <section className="mb-8">
                <div className="flex items-center justify-between mb-4 px-1">
                    <h2 className="text-lg font-bold text-gray-800">
                        {status.isPeriod ? '经期详情记录' : '日常健康打卡'}
                    </h2>
                </div>
                <DailyLogForm 
                    isPeriod={status.isPeriod} 
                    log={todayLog} 
                    onSave={(update) => actions.saveDailyLog(today, update)} 
                />
            </section>
        </div>
    );
}
