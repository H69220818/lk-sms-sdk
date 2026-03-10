import axios from 'axios';
import * as iconv from 'iconv-lite';
import qs from 'qs';


// 类型定义
export interface ClientConfig {
    corpId: string;
    pwd: string;
    mode?: 'http' | 'https';
}

export interface SendOptions {
    mobile: string | string[];
    content: string;
    cell?: string;
    sendTime?: string;
}

export interface SendResult {
    success: boolean;
    count: number;
    message: string;
}

export interface ReceivedMessage {
    mobile: string;
    content: string;
    time: string;
    cell: string | null;
}

export interface BalanceInfo {
    balance: number;
}

export class SMSClient {
    private baseUrl: string;

    constructor(private config: ClientConfig) {
        this.baseUrl = (config.mode || 'https') === 'https'
            ? 'https://sdk2.028lk.com/sdk2'
            : 'http://sdk2.028lk.com:9880';
    }


    /**
     * URLEncode 编码（GB2312）
     * 符合接口文档要求：UrlEncode编码，编码格式：GB2312
     */
    private urlEncode(str: string): string {
        // 1. 先转为 GB2312 字节数组
        const buf = iconv.encode(str, 'gb2312');

        // 2. 对每个字节进行 URLEncode
        let encoded = '';
        for (let i = 0; i < buf.length; i++) {
            encoded += '%' + buf[i].toString(16).toUpperCase().padStart(2, '0');
        }

        return encoded;
    }

    /**
     * URLEncode 编码（GBK）- 备选
     */
    private urlEncodeGBK(str: string): string {
        const buf = iconv.encode(str, 'gbk');
        let encoded = '';
        for (let i = 0; i < buf.length; i++) {
            encoded += '%' + buf[i].toString(16).toUpperCase().padStart(2, '0');
        }
        return encoded;
    }

    // 发送短信

    // 发送短信
    async send(options: SendOptions): Promise<SendResult> {
        const mobile = Array.isArray(options.mobile) ? options.mobile.join(',') : options.mobile;

        try {
            // 1. 先进行 URLEncode 编码
            const encodedContent = this.urlEncode(options.content);

            // 2. 构建参数对象
            const params = {
                CorpID: this.config.corpId,
                Pwd: this.config.pwd,
                Mobile: mobile,
                Content: encodedContent,
                Cell: options.cell || '',
                SendTime: options.sendTime || ''
            };

            // 3. 使用 qs.stringify 并禁用编码
            const queryString = qs.stringify(params, { encode: false });
            const url = `${this.baseUrl}/BatchSend2.aspx?${queryString}`;

            console.log('请求URL:', url);

            const res = await axios.get(url);
            const result = res.data;

            return {
                success: result > 0,
                count: result > 0 ? parseInt(result) : 0,
                message: result > 0 ? `发送成功 ${result} 条` : this.getErrorMsg(result)
            };
        } catch (error) {
            return {
                success: false,
                count: 0,
                message: error instanceof Error ? error.message : '发送失败'
            };
        }
    }
    // 查询余额
    async balance(): Promise<BalanceInfo> {
        try {
            const res = await axios.get(`${this.baseUrl}/SelSum.aspx`, {
                params: { CorpID: this.config.corpId, Pwd: this.config.pwd }
            });
            return { balance: parseInt(res.data) || 0 };
        } catch {
            return { balance: 0 };
        }
    }

    // 获取上行短信
    async receive(): Promise<ReceivedMessage[]> {
        try {
            const res = await axios.get(`${this.baseUrl}/Get.aspx`, {
                params: { CorpID: this.config.corpId, Pwd: this.config.pwd }
            });

            if (!res.data) return [];

            return res.data.split('||')
                .filter((p: string) => p.trim())
                .map((part: string) => {
                    const [mobile, content, time, cell] = part.split('#');
                    return { mobile, content, time, cell: cell || null };
                });
        } catch {
            return [];
        }
    }

    // 获取黑名单
    async getBlockedNumbers(): Promise<string[]> {
        try {
            const res = await axios.get(`${this.baseUrl}/NotSend.aspx`, {
                params: { CorpID: this.config.corpId, Pwd: this.config.pwd }
            });
            return res.data ? res.data.split(',').filter((n: string) => n.trim()) : [];
        } catch {
            return [];
        }
    }

    // 错误码说明
    private getErrorMsg(code: string): string {
        const map: Record<string, string> = {
            '-1': '账号未注册', '-2': '其他错误', '-3': '帐号或密码错误',
            '-5': '余额不足', '-6': '定时时间错误', '-7': '缺少签名',
            '-8': '内容超长', '-9': '号码为空', '-10': '定时时间无效',
            '-11': '号码被屏蔽', '-100': 'IP黑名单', '-101': '频率过快',
            '-102': '账号黑名单', '-103': 'IP未绑定'
        };
        return map[code] || `错误码: ${code}`;
    }
}

// 工厂函数
export const createClient = (config: ClientConfig) => new SMSClient(config);