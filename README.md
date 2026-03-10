# lk-sms-sdk

📱 **凌凯短信平台 Node.js SDK** - 支持 GB2312 编码，符合官方接口规范，完整的 TypeScript 类型定义。

[![npm version](https://img.shields.io/npm/v/lk-sms-sdk.svg)](https://www.npmjs.com/package/lk-sms-sdk)
[![npm downloads](https://img.shields.io/npm/dm/lk-sms-sdk.svg)](https://www.npmjs.com/package/lk-sms-sdk)
[![license](https://img.shields.io/npm/l/lk-sms-sdk.svg)](https://github.com/H69220818/lk-sms-sdk/blob/main/LICENSE)
[![node version](https://img.shields.io/node/v/lk-sms-sdk.svg)](https://nodejs.org)

## 📦 安装

<details>
<summary>点击查看安装方式</summary>

### npm

```bash
npm install lk-sms-sdk
```

### yarn

```bash
yarn add lk-sms-sdk
```

### pnpm

```bash
pnpm add lk-sms-sdk
```

</details>

## 🚀 快速开始

### 1. 初始化客户端

```tsx
import { createClient } from 'lk-sms-sdk';

// 创建短信客户端
const client = createClient({
  corpId: 'your_corp_id',  // 企业ID/账号
  pwd: 'your_password',     // 密码
  mode: 'https'             // 可选 'http' 或 'https'，默认 https
});
```

### 2. 发送短信

```tsx
// 发送单条短信
const result = await client.send({
  mobile: '13800138000',
  content: '您的验证码是123456，5分钟内有效【签名】'
});

console.log(result);
// 输出: { success: true, count: 1, message: '发送成功 1 条' }
```

### 3. 批量发送

```tsx
// 批量发送（最多500个号码）
const result = await client.send({
  mobile: ['13800138000', '13900139000', '13700137000'],
  content: '您的订单已发货【签名】'
});
```

### 4. 查询余额

```tsx
const balance = await client.balance();
console.log(balance);
// 输出: { balance: 1000 }
```

### 5. 获取上行短信

```tsx
const messages = await client.receive();
console.log(messages);
// 输出: [{ mobile: '13800138000', content: '回复内容', time: '20240101120000', cell: null }]
```

### 6. 获取黑名单

```tsx
const blocked = await client.getBlockedNumbers();
console.log(blocked);
// 输出: ['13800138000', '13900139000']
```

## 📚 API 文档

### `createClient(config)`

创建短信客户端实例。

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|------|------|:----:|-------|------|
| `config.corpId` | `string` | ✅ | - | 企业ID/账号 |
| `config.pwd` | `string` | ✅ | - | 密码 |
| `config.mode` | `'http' \| 'https'` | ❌ | `'https'` | 请求协议 |

### `client.send(options)`

发送短信。

**参数**

| 参数 | 类型 | 必填 | 描述 |
|------|------|:----:|------|
| `options.mobile` | `string \| string[]` | ✅ | 手机号或多个手机号（最多500个） |
| `options.content` | `string` | ✅ | 短信内容（必须包含【签名】） |
| `options.cell` | `string` | ❌ | 扩展号 |
| `options.sendTime` | `string` | ❌ | 定时发送，格式：`yyyyMMddHHmmss` |

**返回值**

```tsx
interface SendResult {
  success: boolean;  // 是否成功
  count: number;     // 发送成功条数
  message: string;   // 结果描述
}
```

### `client.balance()`

查询余额。

**返回值**

```tsx
interface BalanceInfo {
  balance: number;  // 剩余短信条数
}
```

### `client.receive()`

获取上行短信（用户回复的短信）。

**返回值**

```tsx
interface ReceivedMessage {
  mobile: string;    // 手机号
  content: string;   // 回复内容
  time: string;      // 回复时间 yyyyMMddHHmmss
  cell: string | null; // 扩展号
}
```

### `client.getBlockedNumbers()`

获取最近1小时内的黑名单号码。

**返回值**

```tsx
string[]  // 被屏蔽的手机号列表
```

## 💡 使用示例

### Express 应用示例

```tsx
import express from 'express';
import { createClient } from 'lk-sms-sdk';

const app = express();
const smsClient = createClient({
  corpId: process.env.SMS_CORP_ID!,
  pwd: process.env.SMS_PWD!
});

app.use(express.json());

// 发送验证码接口
app.post('/send-code', async (req, res) => {
  const { phone } = req.body;
  
  // 生成6位验证码
  const code = Math.floor(100000 + Math.random() * 900000);
  
  const result = await smsClient.send({
    mobile: phone,
    content: `您的验证码是${code}，5分钟内有效【签名】`
  });
  
  res.json(result);
});

// 查询余额接口
app.get('/balance', async (req, res) => {
  const balance = await smsClient.balance();
  res.json(balance);
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

### TypeScript 使用示例

```tsx
import { createClient, type ClientConfig, type SendOptions, type SendResult } from 'lk-sms-sdk';

const config: ClientConfig = {
  corpId: 'your_corp_id',
  pwd: 'your_password'
};

const client = createClient(config);

async function sendSMS(): Promise<SendResult> {
  const options: SendOptions = {
    mobile: '13800138000',
    content: '您的验证码是123456【签名】'
  };
  
  const result = await client.send(options);
  return result;
}
```

## ⚠️ 注意事项

<div className="warning">

- **短信签名**：内容必须包含【签名】，格式为中文括号
- **号码限制**：批量发送建议不超过500个号码
- **频率限制**：获取上行短信和查询余额接口间隔需大于30秒
- **IP绑定**：建议联系客服将服务器IP加入白名单
- **内容长度**：不超过300字，超长会自动拆分

</div>

## 🔧 错误码说明

| 错误码 | 说明 | 解决方法 |
|--------|------|----------|
| -1 | 账号未注册 | 检查账号是否正确 |
| -2 | 其他错误 | 联系技术支持 |
| -3 | 帐号或密码错误 | 核对账号密码 |
| -5 | 余额不足 | 充值 |
| -6 | 定时时间错误 | 检查时间格式 |
| -7 | 缺少签名 | 添加【签名】 |
| -8 | 内容超长 | 缩短内容 |
| -9 | 号码为空 | 填写手机号 |
| -10 | 定时时间无效 | 检查时间是否大于当前时间 |
| -11 | 号码被屏蔽 | 更换手机号 |
| -100 | IP黑名单 | 联系客服 |
| -101 | 频率过快 | 等待30秒后重试 |
| -102 | 账号黑名单 | 联系客服 |
| -103 | IP未绑定 | 添加IP白名单 |

## 📝 更新日志

### 1.0.0 (2026-03-10)

- ✨ **初始发布**
- ✨ 支持发送短信
- ✨ 支持查询余额
- ✨ 支持获取上行短信
- ✨ 支持获取黑名单
- ✨ 支持 GB2312 编码
- 📦 完整的 TypeScript 类型定义

## 🤝 贡献指南

<details>
<summary>点击查看贡献指南</summary>

欢迎提交 Pull Request 或 Issue！

1. **Fork** 本仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的修改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个 **Pull Request**

</details>

## 📄 许可证

MIT © 2026 [胡再靖](https://github.com/H69220818)

## 📮 联系方式

<div className="contact">

- **作者**: [胡再靖](https://github.com/H69220818)
- **邮箱**: [69220818@qq.com](mailto:69220818@qq.com)
- **GitHub**: [@H69220818](https://github.com/H69220818)
- **问题反馈**: [Issues](https://github.com/H69220818/lk-sms-sdk/issues)

</div>

---

## ⭐ Star

如果这个项目对你有帮助，欢迎给个 Star！❤️

<div align="center">
  <sub>Built with ❤️ by 胡再靖</sub>
</div>

```

```
