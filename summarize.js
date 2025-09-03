#!/usr/bin/env node

import { summarizeTextFile } from './llm/deepseek.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log("使用方法: node summarize.js <文本文件路径>");
    console.log("示例: node summarize.js ./screenshots/example.com_2024-01-01T12-00-00-000Z.txt");
    return;
  }

  const filePath = args[0];
  
  try {
    const result = await summarizeTextFile(filePath);
    console.log("\n=== 文本总结 ===");
    console.log(result.summary);
    console.log("\n总结已保存到:", result.summaryPath);
  } catch (error) {
    console.error("总结失败:", error.message);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}