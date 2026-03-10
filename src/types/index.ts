// 客户端配置
export interface ClientConfig {
    corpId: string;      // 账号
    pwd: string;         // 密码
    mode?: 'http' | 'https';  // 模式，默认 https
}

// 发送短信选项
export interface SendOptions {
    mobile: string | string[];  // 手机号
    content: string;            // 内容
    cell?: string;              // 扩展号
    sendTime?: string;          // 定时时间，格式：yyyyMMddHHmmss
}

// 发送结果
export interface SendResult {
    success: boolean;
    count: number;
    message: string;
}

// 上行短信
export interface ReceivedMessage {
    mobile: string;     // 手机号
    content: string;    // 内容
    time: string;       // 时间
    cell: string | null; // 扩展号
}

// 余额信息
export interface BalanceInfo {
    balance: number;    // 余额条数
}