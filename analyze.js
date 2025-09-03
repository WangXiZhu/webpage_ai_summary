#!/usr/bin/env node

import ScreenshotTool from './screenshot.js';
import { summarizeTextFile } from './llm/deepseek.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log("使用方法: node analyze.js <URL> [选项]");
    console.log("选项:");
    console.log("  --width <像素>    设置截图宽度 (默认: 750)");
    console.log("  --height <像素>   设置截图高度 (默认: 1080)");
    console.log("  --full-page       截取整个页面 (默认: true)");
    console.log("  --no-full-page    仅截取当前视口");
    console.log("  --no-summary      不生成文本总结");
    return;
  }

  const url = args[0];
  const options = {};
  let skipSummary = false;

  for (let i = 1; i < args.length; i += 2) {
    const arg = args[i];
    const value = args[i + 1];

    switch (arg) {
      case "--width":
        options.width = parseInt(value);
        break;
      case "--height":
        options.height = parseInt(value);
        break;
      case "--full-page":
        options.fullPage = value !== "false";
        break;
      case "--no-full-page":
        options.fullPage = false;
        i--;
        break;
      case "--no-summary":
        skipSummary = true;
        i--;
        break;
    }
  }

  if (!url.startsWith("http")) {
    console.error("错误: 请提供有效的URL (以 http:// 或 https:// 开头)");
    return;
  }

  const tool = new ScreenshotTool();

  try {
    console.log("=== 开始网页分析 ===");
    
    // 1. 截图并提取文本
    const result = await tool.takeScreenshot(url, options);
    console.log("\n✅ 截图完成:", result.screenshotPath);
    console.log("✅ 文本提取完成:", result.textPath);

    // 2. 生成总结（除非指定跳过）
    if (!skipSummary) {
      console.log("\n=== 开始文本总结 ===");
      const summaryResult = await summarizeTextFile(result.textPath);
      console.log("✅ 总结完成:", summaryResult.summaryPath);
      
      console.log("\n=== 总结内容 ===");
      console.log(summaryResult.summary);
    }

    console.log("\n🎉 所有任务完成！");
    
  } catch (error) {
    console.error("❌ 分析失败:", error.message);
  } finally {
    await tool.close();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}