import { useMemo, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { format, isSameDay } from 'date-fns';
import 'react-day-picker/style.css';
import { usePeriodData } from '../hooks/usePeriodData';
import { getPeriodDays, togglePeriodDayStatus } from '../utils/calendar';
import { cn } from '../components/layout/BottomNav';
import { DailyLogForm } from '../components/DailyLogComponents';
import { Edit2, Check } from 'lucide-react';

export function CalendarView() {
    const { records, logs, actions } = usePeriodData();
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [isEditing, setIsEditing] = useState(false);

    const periodDays = useMemo(() => getPeriodDays(records), [records]);
    const selectedDateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : undefined;
    const selectedLog = selectedDateStr ? logs[selectedDateStr] : undefined;
    const isPeriodDay = selectedDate ? periodDays.some(d => isSameDay(d, selectedDate)) : false;

    const handleSelectDate = (date: Date | undefined) => {
        setSelectedDate(date);
        setIsEditing(false); // Reset edit mode on date change
    };

    const handleTogglePeriodDay = () => {
        if (!selectedDateStr) return;
        const newRecords = togglePeriodDayStatus(records, selectedDateStr, !isPeriodDay);
        actions.updateRecords(newRecords);
    };

    // 修改官方 CSS 的样式变量来匹配我们的主题
    const css = `
    .rdp {
      --rdp-cell-size: 40px;
      --rdp-accent-color: var(--color-primary-500);
      --rdp-background-color: var(--color-gray-50);
      margin: 0;
      width: 100%;
    }
    .rdp-day_selected {
      background-color: var(--color-primary-500) !important;
      color: white !important;
      font-weight: bold;
      border-radius: 50%;
    }
    .rdp-day_today {
      color: var(--color-gray-800);
      font-weight: bold;
    }
    .period-day {
      background-color: var(--color-primary-50) !important;
      color: var(--color-primary-600) !important;
      border-radius: 50%;
    }
    .rdp-nav_button {
      color: var(--color-gray-600);
    }
  `;

  const formatValue = (key: string, val: any) => {
      if (val === undefined || val === null) return null;
      if (typeof val === 'boolean') return val ? '是' : '否';
      
      const dict: Record<string, string> = {
          'spotting': '点滴', 'light': '少', 'normal': '正常', 'heavy': '多',
          'watery': '偏水', 'dark': '深色', 'clots': '血块',
          'none': '无', 'abnormal': '异常',
          'low': '低 (控糖)', 'medium': '中 (正常)', 'high': '高 (放纵)'
      };
      
      if (key === 'painLevel') {
          const painDict = ['无痛', '轻度', '中度', '重度'];
          return painDict[val as number] || val;
      }
      
      return dict[val] || val;
  };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col pb-24">
            <style>{css}</style>

            <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-gray-100 mb-6 relative z-10">
                <h2 className="text-gray-800 font-semibold mb-4 px-2">周期记录</h2>

                <div className="flex justify-center">
                    <DayPicker
                        mode="single"
                        selected={selectedDate}
                        onSelect={handleSelectDate}
                        modifiers={{ period: periodDays }}
                        modifiersClassNames={{
                            period: 'period-day'
                        }}
                        showOutsideDays
                    />
                </div>

                <div className="mt-6 flex flex-wrap gap-4 px-2 text-xs text-gray-500 border-t border-gray-50 pt-4">
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-primary-100 border border-primary-200"></div>
                        <span>经期</span>
                    </div>
                </div>
            </div>

            {/* 当天详情展示 */}
            {selectedDate && (
                <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm animate-in zoom-in-95 duration-200">
                    <div className="flex justify-between items-center mb-3 border-b border-gray-50 pb-2">
                        <h3 className="text-gray-800 font-bold">
                            {format(selectedDate, 'M月d日')} 记录信息
                        </h3>
                        <button 
                            onClick={() => setIsEditing(!isEditing)}
                            className="flex items-center gap-1 text-primary-500 hover:text-primary-600 transition-colors bg-primary-50 px-3 py-1.5 rounded-full text-xs font-semibold"
                        >
                            {isEditing ? (
                                <>完成 <Check size={14} /></>
                            ) : (
                                selectedLog && Object.keys(selectedLog).filter(k => k !== 'date' && k !== 'notes').length > 0 ? (
                                    <>编辑 <Edit2 size={14} /></>
                                ) : (
                                    <>添加记录 <Edit2 size={14} /></>
                                )
                            )}
                        </button>
                    </div>
                    
                    {isEditing ? (
                        <div className="mt-4 pb-2">
                            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl mb-4 border border-gray-100">
                                <div>
                                    <h4 className="text-[13px] font-bold text-gray-800">当天处于月经期</h4>
                                    <p className="text-[11px] text-gray-400 mt-0.5">可通过开关补填或取消经期跨度</p>
                                </div>
                                <button 
                                    onClick={handleTogglePeriodDay}
                                    className={cn(
                                        "relative w-12 h-6 rounded-full transition-colors",
                                        isPeriodDay ? "bg-primary-500" : "bg-gray-300"
                                    )}
                                >
                                    <div className={cn(
                                        "absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full shadow-sm transition-all",
                                        isPeriodDay ? "left-[26px]" : "left-[2px]"
                                    )}></div>
                                </button>
                            </div>

                            <DailyLogForm 
                                isPeriod={isPeriodDay} 
                                log={selectedLog} 
                                onSave={(update) => {
                                    if (selectedDateStr) {
                                        actions.saveDailyLog(selectedDateStr, update);
                                    }
                                }} 
                            />
                        </div>
                    ) : (
                        selectedLog && Object.keys(selectedLog).filter(k => k !== 'date' && k !== 'notes').length > 0 ? (
                            <div className="space-y-3 text-sm">
                                {selectedLog.flowAmount && (
                                    <div className="flex justify-between items-center"><span className="text-gray-500">经期流量</span><span className="font-medium text-gray-800">{formatValue('flowAmount', selectedLog.flowAmount)}</span></div>
                                )}
                                {selectedLog.flowTexture && (
                                    <div className="flex justify-between items-center"><span className="text-gray-500">经血性状</span><span className="font-medium text-gray-800">{formatValue('flowTexture', selectedLog.flowTexture)}</span></div>
                                )}
                                {selectedLog.discharge && (
                                    <div className="flex justify-between items-center"><span className="text-gray-500">白带状况</span><span className="font-medium text-gray-800">{formatValue('discharge', selectedLog.discharge)}</span></div>
                                )}
                                {selectedLog.painLevel !== undefined && (
                                    <div className="flex justify-between items-center"><span className="text-gray-500">疼痛等级</span><span className="font-medium text-gray-800">{formatValue('painLevel', selectedLog.painLevel)}</span></div>
                                )}
                                {selectedLog.sleptLate !== undefined && (
                                    <div className="flex justify-between items-center"><span className="text-gray-500">是否熬夜</span><span className="font-medium text-gray-800">{formatValue('sleptLate', selectedLog.sleptLate)}</span></div>
                                )}
                                {selectedLog.ateHealthy !== undefined && (
                                    <div className="flex justify-between items-center"><span className="text-gray-500">健康饮食</span><span className="font-medium text-gray-800">{formatValue('ateHealthy', selectedLog.ateHealthy)}</span></div>
                                )}
                                {selectedLog.sugarIntake && (
                                    <div className="flex justify-between items-center"><span className="text-gray-500">糖分摄入</span><span className="font-medium text-gray-800">{formatValue('sugarIntake', selectedLog.sugarIntake)}</span></div>
                                )}
                            </div>
                        ) : (
                            <div className="py-6 text-center flex flex-col items-center">
                                <div className="w-12 h-12 rounded-full bg-gray-50 mb-2 flex items-center justify-center">
                                    <span className="text-gray-300">✍️</span>
                                </div>
                                <p className="text-gray-400 text-sm">当天暂无详细打卡记录</p>
                                <p className="text-gray-300 text-xs mt-1">点击右上角添加记录</p>
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
}
