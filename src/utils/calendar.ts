import { eachDayOfInterval, isSameDay, differenceInDays, format } from 'date-fns';
import type { PeriodRecord } from '../types';
import { getTodayStr } from './date';

/**
 * 安全解析本地日期字符串 (YYYY-MM-DD)，避免 UTC 时区偏移
 */
const parseLocalDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
};

/**
 * 获取所有被标记为“经期”的具体天数数组
 * 供日历组件使用以渲染高亮
 */
export const getPeriodDays = (records: PeriodRecord[]): Date[] => {
    const days: Date[] = [];

    records.forEach(record => {
        // 如果结束日期还没填，说明正在进行中，那么就取到今天为止
        const endDate = record.endDate ? parseLocalDate(record.endDate) : new Date();

        // 如果开始和结束在同一天，或者 end 在 start 之前（防脏数据）
        if (parseLocalDate(record.startDate).getTime() > endDate.getTime()) {
            return;
        }

        try {
            const daysInRecord = eachDayOfInterval({
                start: parseLocalDate(record.startDate),
                end: endDate
            });
            days.push(...daysInRecord);
        } catch (e) {
            console.warn('Invalid date range:', record);
        }
    });

    // 去重 (防止有重叠记录导致同一天被加入了两次)
    const uniqueDays = days.filter(
        (date, index, self) =>
            index === self.findIndex((d) => isSameDay(d, date))
    );

    return uniqueDays;
};

/**
 * 健壮的经期修改算法 (区间扁平化与重建法)
 * 直接将 records 展开为具体的每日历天，进行增删，再重新拼凑为连续区间
 */
export const togglePeriodDayStatus = (records: PeriodRecord[], targetDateStr: string, isPeriod: boolean): PeriodRecord[] => {
    const allDaysStr = new Set<string>();
    let hadOngoing = false;
    const todayStr = getTodayStr();

    // 1. 扁平化所有天数
    records.forEach(r => {
        if (r.endDate === null) hadOngoing = true;
        
        const start = parseLocalDate(r.startDate);
        const end = r.endDate ? parseLocalDate(r.endDate) : parseLocalDate(todayStr); // ongoing 取今天
        
        if (start.getTime() > end.getTime()) return; // skip corrupt data
        
        try {
            const daysInRecord = eachDayOfInterval({ start, end });
            daysInRecord.forEach(d => allDaysStr.add(format(d, 'yyyy-MM-dd')));
        } catch(e) {}
    });

    // 2. 增删目标天数
    if (isPeriod) {
        allDaysStr.add(targetDateStr);
    } else {
        allDaysStr.delete(targetDateStr);
    }

    if (allDaysStr.size === 0) return [];

    // 3. 排序重组为连续区间
    const sortedDays = Array.from(allDaysStr).sort(); // YYYY-MM-DD 字符串按字母序就是日期序
    const newRecords: PeriodRecord[] = [];
    
    let currentStart = sortedDays[0];
    let currentEnd = sortedDays[0];
    
    for (let i = 1; i < sortedDays.length; i++) {
        const d = sortedDays[i];
        const prevDate = parseLocalDate(currentEnd);
        const currDate = parseLocalDate(d);
        
        if (differenceInDays(currDate, prevDate) === 1) {
            // 连续
            currentEnd = d;
        } else {
            // 断开，闭合上一个区间
            newRecords.push({
                id: crypto.randomUUID(),
                startDate: currentStart,
                endDate: currentEnd
            });
            currentStart = d;
            currentEnd = d;
        }
    }
    // 推入最后一段
    newRecords.push({
        id: crypto.randomUUID(),
        startDate: currentStart,
        endDate: currentEnd
    });

    // 4. 恢复 ongoing 状态
    // 如果原先有正在进行中的经期，且新的最新记录区间延展到了今天或以后，我们将其重设为 null (Ongoing)
    if (hadOngoing) {
        const lastRecord = newRecords[newRecords.length - 1];
        if (lastRecord.endDate !== null && lastRecord.endDate >= todayStr) {
            lastRecord.endDate = null;
        }
    }

    return newRecords;
};
