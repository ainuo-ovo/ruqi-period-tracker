import { useState, useEffect } from 'react';
import type { PeriodRecord, UserSettings, AppState, DailyHealthLog } from '../types';

const STORAGE_KEY = 'period_tracker_data';

const defaultSettings: UserSettings = {
    cycleLength: 28,
    periodLength: 5,
};

const defaultState: AppState = {
    records: [],
    settings: defaultSettings,
    logs: {},
};

export function usePeriodData() {
    // 懒加载初始状态
    const [data, setData] = useState<AppState>(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                // 尝试合并可能的旧数据结构与新的默认设置
                const parsed = JSON.parse(stored);
                return {
                    records: parsed.records || [],
                    settings: { ...defaultSettings, ...(parsed.settings || {}) },
                    logs: parsed.logs || {}
                };
            }
        } catch (error) {
            console.error('Failed to parse stored data:', error);
        }
        return defaultState;
    });

    // 当数据变化时保存到 localStorage
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }, [data]);

    // --- Actions ---

    // 记录一次新的经期开始
    const startPeriod = (date: string) => {
        const newRecord: PeriodRecord = {
            id: crypto.randomUUID(), // 使用原生加密 API 生成唯一 ID
            startDate: date,
            endDate: null,
        };

        setData(prev => ({
            ...prev,
            records: [...prev.records, newRecord]
        }));
    };

    // 结束当前经期
    const endPeriod = (id: string, endDate: string) => {
        setData(prev => ({
            ...prev,
            records: prev.records.map(r =>
                r.id === id ? { ...r, endDate } : r
            )
        }));
    };

    // 删除某条记录
    const deleteRecord = (id: string) => {
        setData(prev => ({
            ...prev,
            records: prev.records.filter(r => r.id !== id)
        }));
    };

    // 更新设置
    const updateSettings = (newSettings: Partial<UserSettings>) => {
        setData(prev => ({
            ...prev,
            settings: { ...prev.settings, ...newSettings }
        }));
    };

    // 保存每日记录
    const saveDailyLog = (date: string, logUpdate: Partial<DailyHealthLog>) => {
        setData(prev => {
            const currentLog = prev.logs[date] || { date };
            return {
                ...prev,
                logs: {
                    ...prev.logs,
                    [date]: { ...currentLog, ...logUpdate }
                }
            };
        });
    };

    // 从日历等组件强行重设记录集（由扁平化重组算法生成的新 records）
    const updateRecords = (newRecords: PeriodRecord[]) => {
        setData(prev => ({
            ...prev,
            records: newRecords
        }));
    };

    // 清除所有数据
    const clearAllData = () => {
        setData(defaultState);
    };

    // 获取当前是否有正在进行的经期
    const activeRecord = data.records.find(r => r.endDate === null);

    return {
        records: data.records,
        settings: data.settings,
        logs: data.logs || {},
        activeRecord,
        actions: {
            startPeriod,
            endPeriod,
            deleteRecord,
            updateSettings,
            saveDailyLog,
            updateRecords,
            clearAllData
        }
    };
}
