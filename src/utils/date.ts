import { differenceInDays, addDays } from 'date-fns';
import type { PeriodRecord, UserSettings } from '../types';

/**
 * 核心日历推算逻辑
 */

// 获取今天日期 (规范化到本地时区的0点)
export const getTodayStr = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}

// 获取当前记录中，最近一次的已完成记录（用于推算预测）
export const getLastCompletedRecord = (records: PeriodRecord[]) => {
    const completed = records.filter(r => r.endDate !== null);
    if (completed.length === 0) return null;

    // 按照开始时间倒序
    return completed.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];
}

// 综合当前状态
export const calculateCurrentCycleStatus = (records: PeriodRecord[], settings: UserSettings) => {
    const todayDate = new Date(getTodayStr());

    // 1. 是否正在经期中
    const active = records.find(r => r.endDate === null);
    if (active) {
        const daysSinceStart = differenceInDays(todayDate, new Date(active.startDate)) + 1;
        return {
            isPeriod: true,
            isActive: true,
            title: '月经期',
            subtitle: `第 ${daysSinceStart} 天`,
            days: daysSinceStart,
            actionText: '月经结束'
        };
    }

    // 2. 如果不在经期中，寻找最后一次记录进行预测
    const lastRecord = [...records].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];

    if (!lastRecord) {
        return {
            isPeriod: false,
            isActive: false,
            title: '暂无记录',
            subtitle: '点击下方按钮开始记录',
            days: 0,
            actionText: '月经开始'
        };
    }

    // 计算周期天数 (从上一次 startDate 起算)
    const currentCycleDay = differenceInDays(todayDate, new Date(lastRecord.startDate)) + 1;

    // 预测下一次开始时间
    const nextPredictedStart = addDays(new Date(lastRecord.startDate), settings.cycleLength);
    const daysUntilNext = differenceInDays(nextPredictedStart, todayDate);

    // 如果延期了
    if (daysUntilNext < 0) {
        return {
            isPeriod: false,
            isActive: false,
            title: '预测已延期',
            subtitle: `推迟了 ${Math.abs(daysUntilNext)} 天`,
            days: currentCycleDay,
            actionText: '月经开始'
        }
    }

    // 如果快来了 (提前3天预警)
    if (daysUntilNext <= 3 && daysUntilNext > 0) {
        return {
            isPeriod: false,
            isActive: false,
            title: '近期预测',
            subtitle: `还有 ${daysUntilNext} 天`,
            days: currentCycleDay,
            actionText: '月经开始'
        }
    }

    // 正常预测
    return {
        isPeriod: false,
        isActive: false,
        title: `周期第 ${currentCycleDay} 天`,
        subtitle: `距离下次大约 ${daysUntilNext} 天`,
        days: currentCycleDay,
        actionText: '月经开始'
    }
}
