import { SMSClient } from './client';
export * from './types';

// 导出客户端类
export { SMSClient };

// 或者更简单的方式
export function createClient(config: {
    corpId: string;
    pwd: string;
    mode?: 'http' | 'https';
}) {
    return new SMSClient(config);
}

// 默认导出
export default SMSClient;