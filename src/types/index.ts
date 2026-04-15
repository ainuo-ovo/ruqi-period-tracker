export interface PeriodRecord {
    id: string;              // 唯一标识符
    startDate: string;       // 经期开始日期 (YYYY-MM-DD)，使用 ISO 日期字符串保持纯净数据
    endDate: string | null;  // 经期结束日期，null 表示正在进行中
    notes?: string;          // 备注
}

export interface UserSettings {
    cycleLength: number;     // 默认生理周期天数 (次于次的间隔)
    periodLength: number;    // 默认经期持续天数
}

export interface DailyHealthLog {
    date: string; // YYYY-MM-DD
    
    // --- 经期专属数据 ---
    flowAmount?: 'spotting' | 'light' | 'normal' | 'heavy'; // 量：点滴、少、正常、多
    flowTexture?: 'normal' | 'dark' | 'clots';            // 性状：正常、深色、有血块
    discharge?: 'none' | 'normal' | 'abnormal';             // 白带：无、正常、异常
    painLevel?: 0 | 1 | 2 | 3;                              // 疼痛：0无，1轻，2中，3重
    
    // --- 日常健康数据 ---
    sleptLate?: boolean;                                    // 熬夜：true为熬夜，false为正常作息
    ateHealthy?: boolean;                                   // 饮食：true为健康饮食，false为不够健康
    sugarIntake?: 'low' | 'medium' | 'high';                // 糖分：低、中、高控制
    
    notes?: string;                                         // 自由备注
}

export interface AppState {
    records: PeriodRecord[];
    settings: UserSettings;
    logs: Record<string, DailyHealthLog>; // 按 YYYY-MM-DD 为 key 存储每日打卡记录
}
