// Please install OpenAI SDK first: `npm install openai`

import OpenAI from "openai";
import fs from "fs";
import path from "path";

// Validate environment variables
if (!process.env.DEEPSEEK_API_KEY) {
  throw new Error('DEEPSEEK_API_KEY environment variable is required. Please set it in your .env file or environment.');
}

const openai = new OpenAI({
  baseURL: "https://api.deepseek.com",
  apiKey: process.env.DEEPSEEK_API_KEY,
});

export async function summarizeText(textContent) {
  try {
    const completion = await openai.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: `你是一个专业的文本分析助手。请按以下结构系统性地总结文本内容，并用中文回答：

## 📊 内容优先级分析

### 🔴 最高优先级（核心观点）
- 文本的主旨和核心论点
- 最重要的结论或建议

### 🟡 中等优先级（关键信息）
- 主要的分论点和支撑论据
- 重要的数据、事实或案例
- 作者的关键观点和立场

### 🟢 较低优先级（补充细节）
- 背景信息和上下文
- 次要的观点或补充说明
- 具体的实施方法或步骤

## 📋 总结格式要求
1. 使用清晰的标题和编号
2. 每个要点用1-2句话概括
3. 按重要性从高到低排列
4. 如有数据或具体建议，请单独列出

请确保总结简洁明了，便于快速理解文本核心内容。`
        },
        { 
          role: "user", 
          content: textContent 
        }
      ],
      model: "deepseek-chat",
      max_tokens: 1500,
      temperature: 0.2,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error("文本总结失败:", error.message);
    throw error;
  }
}

export async function summarizeTextFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error(`文件不存在: ${filePath}`);
    }

    // 读取文本文件内容
    const content = fs.readFileSync(filePath, 'utf8');
    
    // 提取纯文本内容（去掉标题等元数据）
    const lines = content.split('\n');
    const contentStartIndex = lines.findIndex(line => line === '================================================');
    let textToSummarize;
    
    if (contentStartIndex !== -1) {
      textToSummarize = lines.slice(contentStartIndex + 2).join('\n').trim();
    } else {
      textToSummarize = content;
    }

    if (!textToSummarize.trim()) {
      throw new Error("文本内容为空");
    }

    console.log(`正在总结文本内容，长度: ${textToSummarize.length}字符`);
    
    const summary = await summarizeText(textToSummarize);
    
    // 保存总结结果
    const summaryDir = path.join(path.dirname(filePath), 'summaries');
    if (!fs.existsSync(summaryDir)) {
      fs.mkdirSync(summaryDir, { recursive: true });
    }
    
    const filename = path.basename(filePath, '.txt');
    const summaryPath = path.join(summaryDir, `${filename}_summary.txt`);
    
    fs.writeFileSync(summaryPath, summary, 'utf8');
    console.log(`总结已保存: ${summaryPath}`);
    
    return {
      summary,
      summaryPath
    };
  } catch (error) {
    console.error("文件总结失败:", error.message);
    throw error;
  }
}
