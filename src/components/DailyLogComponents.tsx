import React from 'react';
import type { DailyHealthLog } from '../types';
import { cn } from './layout/BottomNav';
import { Droplet, Frown, Moon, Apple, Activity, Cloud } from 'lucide-react';

interface DailyLogFormProps {
    isPeriod: boolean;
    log: DailyHealthLog | undefined;
    onSave: (update: Partial<DailyHealthLog>) => void;
}

export function DailyLogForm({ isPeriod, log, onSave }: DailyLogFormProps) {
    const handleUpdate = (update: Partial<DailyHealthLog>) => {
        onSave(update);
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {isPeriod && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <OptionGroup
                        title="经量"
                        icon={<Droplet size={16} />}
                        options={[
                            { label: '点滴', value: 'spotting' },
                            { label: '少', value: 'light' },
                            { label: '正常', value: 'normal' },
                            { label: '多', value: 'heavy' },
                        ]}
                        currentValue={log?.flowAmount}
                        onChange={(val) => handleUpdate({ flowAmount: val as any })}
                    />
                    
                    <OptionGroup
                        title="性状"
                        icon={<Activity size={16} />}
                        options={[
                            { label: '正常', value: 'normal' },
                            { label: '深色', value: 'dark' },
                            { label: '血块', value: 'clots' },
                        ]}
                        currentValue={log?.flowTexture}
                        onChange={(val) => handleUpdate({ flowTexture: val as any })}
                    />

                    <OptionGroup
                        title="白带"
                        icon={<Cloud size={16} />}
                        options={[
                            { label: '无', value: 'none' },
                            { label: '正常', value: 'normal' },
                            { label: '异常', value: 'abnormal' },
                        ]}
                        currentValue={log?.discharge}
                        onChange={(val) => handleUpdate({ discharge: val as any })}
                    />

                    <OptionGroup
                        title="疼痛等级"
                        icon={<Frown size={16} />}
                        options={[
                            { label: '无', value: 0 },
                            { label: '轻度', value: 1 },
                            { label: '中度', value: 2 },
                            { label: '重度', value: 3 },
                        ]}
                        currentValue={log?.painLevel}
                        onChange={(val) => handleUpdate({ painLevel: val as any })}
                    />
                    
                    <div className="h-px bg-gray-100 my-4"></div>
                </div>
            )}

            {/* 非经期也能记录的健康习惯 */}
            <div className="space-y-4">
                <ToggleGroup
                    title="昨晚是否熬夜？"
                    icon={<Moon size={16} />}
                    isTrue={log?.sleptLate === true}
                    isFalse={log?.sleptLate === false}
                    onSelect={(val) => handleUpdate({ sleptLate: val })}
                    trueLabel="是"
                    falseLabel="否"
                />
                
                <ToggleGroup
                    title="今天饮食健康吗？"
                    icon={<Apple size={16} />}
                    isTrue={log?.ateHealthy === true}
                    isFalse={log?.ateHealthy === false}
                    onSelect={(val) => handleUpdate({ ateHealthy: val })}
                    trueLabel="健康"
                    falseLabel="不健康"
                />

                <OptionGroup
                    title="糖分摄入"
                    options={[
                        { label: '低 (控糖)', value: 'low' },
                        { label: '中 (正常)', value: 'medium' },
                        { label: '高 (放纵)', value: 'high' },
                    ]}
                    currentValue={log?.sugarIntake}
                    onChange={(val) => handleUpdate({ sugarIntake: val as any })}
                />
            </div>
        </div>
    );
}

// --- Helper Components ---

function OptionGroup({
    title,
    icon,
    options,
    currentValue,
    onChange
}: {
    title: string;
    icon?: React.ReactNode;
    options: { label: string; value: string | number }[];
    currentValue: string | number | undefined;
    onChange: (val: string | number) => void;
}) {
    return (
        <div className="bg-white rounded-3xl p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100/60">
            <h3 className="text-gray-500 font-medium text-sm mb-3 flex items-center gap-2">
                {icon && <span className="text-gray-400">{icon}</span>}
                {title}
            </h3>
            <div className="flex gap-2">
                {options.map(opt => {
                    const isActive = currentValue === opt.value;
                    return (
                        <button
                            key={opt.value}
                            onClick={() => onChange(opt.value)}
                            className={cn(
                                "flex-1 py-2 px-1 text-sm font-medium rounded-2xl transition-all duration-200 border",
                                isActive
                                    ? "bg-primary-50 border-primary-200 text-primary-700 shadow-sm"
                                    : "bg-gray-50/50 border-transparent text-gray-500 hover:bg-gray-100"
                            )}
                        >
                            {opt.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function ToggleGroup({
    title,
    icon,
    isTrue,
    isFalse,
    onSelect,
    trueLabel,
    falseLabel
}: {
    title: string;
    icon?: React.ReactNode;
    isTrue: boolean;
    isFalse: boolean;
    onSelect: (val: boolean) => void;
    trueLabel: string;
    falseLabel: string;
}) {
    return (
        <div className="bg-white rounded-3xl p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100/60">
            <h3 className="text-gray-500 font-medium text-sm mb-3 flex items-center gap-2">
                {icon && <span className="text-gray-400">{icon}</span>}
                {title}
            </h3>
            <div className="flex gap-2">
                <button
                    onClick={() => onSelect(true)}
                    className={cn(
                        "flex-1 py-2 px-1 text-sm font-medium rounded-2xl transition-all duration-200 border",
                        isTrue
                            ? "bg-primary-50 border-primary-200 text-primary-700 shadow-sm"
                            : "bg-gray-50/50 border-transparent text-gray-500 hover:bg-gray-100"
                    )}
                >
                    {trueLabel}
                </button>
                <button
                    onClick={() => onSelect(false)}
                    className={cn(
                        "flex-1 py-2 px-1 text-sm font-medium rounded-2xl transition-all duration-200 border",
                        isFalse
                            ? "bg-primary-50 border-primary-200 text-primary-700 shadow-sm"
                            : "bg-gray-50/50 border-transparent text-gray-500 hover:bg-gray-100"
                    )}
                >
                    {falseLabel}
                </button>
            </div>
        </div>
    );
}
