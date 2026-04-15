import { useMemo } from 'react';
import { usePeriodData } from '../hooks/usePeriodData';
import { differenceInDays, format } from 'date-fns';
import { LineChart, Lightbulb, AlertCircle } from 'lucide-react';
import { cn } from '../components/layout/BottomNav';

export function Stats() {
    const { records, settings, logs } = usePeriodData();

    // 1. Calculate Cycle History
    const cycleHistory = useMemo(() => {
        // 需要至少两条 startDate 来计算周期长度
        const sortedRecords = [...records].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
        const history = [];
        for (let i = 0; i < sortedRecords.length - 1; i++) {
            const current = sortedRecords[i];
            const next = sortedRecords[i + 1];
            const length = differenceInDays(new Date(next.startDate), new Date(current.startDate));
            history.push({
                month: format(new Date(next.startDate), 'M月'),
                length,
                isNormal: length >= 21 && length <= 35, // 一般认为21-35天是正常范围
            });
        }
        return history.slice(-6); // 只取最近6个周期
    }, [records]);

    // 2. Compute Insights
    const insights = useMemo(() => {
        const result = [];
        const logValues = Object.values(logs || {});
        const recordedDaysCount = logValues.length;

        // 判断熬夜
        const lateDays = logValues.filter(l => l.sleptLate === true).length;
        if (recordedDaysCount >= 3 && lateDays / recordedDaysCount > 0.4) {
             result.push({
                type: 'warning',
                text: '最近经常熬夜。充足的作息对于内分泌环境至关重要，建议改善睡眠以减轻可能的经前波动。',
                icon: AlertCircle
            });
        } else if (recordedDaysCount > 3 && lateDays === 0) {
             result.push({
                type: 'positive',
                text: '近期几乎没有熬夜记录，极为自律！优秀的作息是生理期平稳度过的一大保障。',
                icon: Lightbulb
            });
        }

        // 判断高糖分
        const highSugarDays = logValues.filter(l => l.sugarIntake === 'high').length;
        if (highSugarDays > 2) {
             result.push({
                type: 'warning',
                text: '近期糖分摄入偶尔偏高。减少快速糖分的摄入有助于缓解痛经和抑制情绪起伏。',
                icon: AlertCircle
            });
        }

        // 月经细节洞察
        const painLogs = logValues.filter(l => l.painLevel !== undefined && l.painLevel >= 2);
        if (painLogs.length > 0) {
             result.push({
                type: 'neutral',
                text: '上个周期记录到较高的疼痛反馈。如果下次依然严重，建议生成健康卡并在就诊时出示给医生。',
                icon: AlertCircle
            });
        }

        // 默认保底
        if (result.length === 0) {
            result.push({
                type: 'neutral',
                text: '持续保持每天打卡的好习惯哦，系统会逐渐为你描绘出清晰的健康图景。',
                icon: Lightbulb
            });
        }

        return result;
    }, [logs]);

    // 计算图表最高天数以便标准化（保底40天，最高可到周期最大值）
    const maxChartDays = Math.max(40, ...cycleHistory.map(c => c.length));

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col pb-24 space-y-6">
            
            <div className="px-2 pt-2">
                <h2 className="text-xl font-bold text-gray-800">统计与洞察</h2>
                <p className="text-sm text-gray-400 mt-1">发掘关于你身体的长期趋势</p>
            </div>

            {/* 图表卡片 */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-10">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <LineChart className="text-primary-500" size={18} />
                        周期长度走势
                    </h3>
                    <span className="text-xs font-medium text-primary-500 bg-primary-50 px-2 py-0.5 rounded-full">近6次</span>
                </div>

                {cycleHistory.length >= 1 ? (
                    <div className="relative h-44 w-full mt-8 mb-6 pr-4 pl-4">
                        {/* SVG Line Background */}
                        <svg className="absolute inset-x-4 inset-y-0 w-[calc(100%-2rem)] h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                            <defs>
                                <linearGradient id="line-gradient" x1="0" x2="0" y1="0" y2="1">
                                    <stop offset="0%" stopColor="var(--color-primary-500)" stopOpacity="0.2" />
                                    <stop offset="100%" stopColor="var(--color-primary-500)" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            
                            {/* Area Fill */}
                            {cycleHistory.length > 1 && (
                                <polyline 
                                    points={`0,100 ${cycleHistory.map((c, i) => `${(i / (cycleHistory.length - 1)) * 100},${100 - Math.min((c.length / maxChartDays) * 100, 100)}`).join(" ")} 100,100`} 
                                    fill="url(#line-gradient)" 
                                />
                            )}
                            
                            {/* Line Path */}
                            <polyline 
                                points={cycleHistory.map((c, i) => `${cycleHistory.length > 1 ? (i / (cycleHistory.length - 1)) * 100 : 50},${100 - Math.min((c.length / maxChartDays) * 100, 100)}`).join(" ")} 
                                fill="none" 
                                stroke="var(--color-primary-500)" 
                                strokeWidth="3" 
                                vectorEffect="non-scaling-stroke"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />
                        </svg>

                        {/* Baseline */}
                        <div className="absolute left-4 right-4 border-b border-dashed border-primary-200 pointer-events-none"
                             style={{ top: `${100 - (settings.cycleLength / maxChartDays) * 100}%` }}>
                             <span className="absolute right-1 -top-[18px] text-[10px] text-primary-400 font-medium bg-white/70 backdrop-blur-sm px-1.5 rounded">标准 {settings.cycleLength}天</span>
                        </div>

                        {/* Dots and Labels */}
                        <div className="absolute inset-x-4 inset-y-0 w-[calc(100%-2rem)] h-full pointer-events-none">
                            {cycleHistory.map((cycle, i) => {
                                 const xPct = cycleHistory.length > 1 ? (i / (cycleHistory.length - 1)) * 100 : 50;
                                 const yPct = 100 - Math.min((cycle.length / maxChartDays) * 100, 100);
                                 
                                 return (
                                     <div key={i} className="absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 group pointer-events-auto cursor-pointer"
                                          style={{ left: `${xPct}%`, top: `${yPct}%` }}>
                                          
                                          {/* Tooltip */}
                                          <span className="absolute -top-7 text-[10px] text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity bg-primary-600 px-2.5 py-0.5 rounded-full whitespace-nowrap shadow-sm">
                                              {cycle.length} 天
                                          </span>

                                          {/* Circle Dot */}
                                          <div className={cn(
                                              "w-3 h-3 rounded-full border-2 border-white shadow-sm transition-transform duration-200 group-hover:scale-150", 
                                              cycle.isNormal ? "bg-primary-500" : "bg-gray-400"
                                          )}></div>
                                          
                                          {/* Label Month */}
                                          <span className="absolute top-4 text-[10px] text-gray-400 font-medium whitespace-nowrap mt-1">
                                              {cycle.month}
                                          </span>
                                     </div>
                                 )
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="h-44 flex flex-col items-center justify-center text-center px-4">
                        <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center mb-3">
                             <LineChart className="text-primary-300" size={20} />
                        </div>
                        <p className="text-gray-600 font-medium text-[13px]">暂无足够的数据</p>
                        <p className="text-gray-400 text-[11px] mt-1.5 leading-relaxed max-w-[200px]">
                            系统需要您记录至少**两次**月经，才能计算出它们之间的周期相隔了多少天哦。
                        </p>
                    </div>
                )}
            </div>

            {/* 文字洞察 */}
            <div className="space-y-3">
                <h3 className="font-bold text-gray-800 px-2 mb-4">智能生活洞察</h3>
                {insights.map((insight, i) => {
                    const Icon = insight.icon;
                    return (
                        <div key={i} className={cn(
                            "rounded-3xl p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] border flex gap-4 transition-all hover:scale-[1.01]",
                            insight.type === 'warning' ? "bg-red-50/40 border-red-100" :
                            insight.type === 'positive' ? "bg-green-50/40 border-green-100" :
                            "bg-white border-gray-100"
                        )}>
                            <div className={cn(
                                "shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm",
                                insight.type === 'warning' ? "bg-white text-red-500 border border-red-100" :
                                insight.type === 'positive' ? "bg-white text-green-500 border border-green-100" :
                                "bg-gradient-to-br from-gray-50 to-gray-100 text-gray-500 border border-gray-200/50"
                            )}>
                                <Icon size={20} />
                            </div>
                            <p className={cn(
                                "text-[13px] font-medium leading-relaxed flex-1 mt-0.5",
                                insight.type === 'warning' ? "text-red-800" :
                                insight.type === 'positive' ? "text-green-800" :
                                "text-gray-600"
                            )}>
                                {insight.text}
                            </p>
                        </div>
                    );
                })}
            </div>
            
        </div>
    );
}
