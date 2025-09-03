#!/usr/bin/env node

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class ScreenshotTool {
  constructor() {
    this.browser = null;
    this.screenshotDir = "./screenshots";
  }

  async init() {
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }

    this.browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  }

  validateUrl(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  }

  async takeScreenshot(url, options = {}) {
    if (!this.validateUrl(url)) {
      throw new Error('无效的URL格式，请提供以 http:// 或 https:// 开头的完整URL');
    }

    if (!this.browser) {
      await this.init();
    }

    const page = await this.browser.newPage();

    try {
      // 设置视口 - 使用设备模拟更好的尺寸
      const width = options.width || 750;
      const height = options.height || 1080;

      await page.setViewport({
        width: width,
        height: height,
        deviceScaleFactor: 1,
      });

      // 设置用户代理
      await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
      );

      console.log(`正在访问: ${url}`);
      await page.goto(url, {
        waitUntil: "networkidle0",
        timeout: 45000,
      });

      // 滚动页面以触发懒加载图片
      await page.evaluate(async () => {
        const scrollHeight = document.body.scrollHeight;
        const viewportHeight = window.innerHeight;
        
        // 逐步滚动页面，确保所有懒加载图片都被触发
        for (let i = 0; i <= scrollHeight; i += viewportHeight / 2) {
          window.scrollTo(0, i);
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // 滚动回顶部
        window.scrollTo(0, 0);
      });

      // 等待所有图片、背景图片和其他资源完全加载
      await page.evaluate(async () => {
        // 等待所有图片元素加载完成（包括滚动后新加载的）
        const waitForAllImages = () => {
          const images = Array.from(document.images);
          return Promise.all(images.map((img) => {
            if (img.complete && img.naturalHeight !== 0 && img.naturalWidth !== 0) {
              return Promise.resolve();
            }
            return new Promise((resolve) => {
              const timeout = setTimeout(resolve, 15000); // 增加到15秒
              img.addEventListener("load", () => {
                clearTimeout(timeout);
                resolve();
              });
              img.addEventListener("error", () => {
                clearTimeout(timeout);
                resolve();
              });
            });
          }));
        };

        // 等待网络空闲，确保所有资源加载完成
        const waitForNetworkIdle = () => {
          return new Promise((resolve) => {
            let timeout;
            const resetTimeout = () => {
              clearTimeout(timeout);
              timeout = setTimeout(resolve, 3000); // 增加到3秒
            };
            
            const observer = new PerformanceObserver((list) => {
              const entries = list.getEntries();
              const hasPendingImages = entries.some(entry => 
                entry.initiatorType === 'img' && entry.responseEnd === 0
              );
              if (!hasPendingImages) resetTimeout();
            });
            
            resetTimeout();
            observer.observe({ entryTypes: ['resource'] });
          });
        };

        // 等待所有资源加载完成
        await Promise.all([
          waitForAllImages(),
          waitForNetworkIdle(),
          document.fonts.ready,
        ]);

        // 再次检查是否有新加载的图片
        await waitForAllImages();
      });

      // 额外等待确保所有动画和过渡完成
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // 生成文件名
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const hostname = new URL(url).hostname;
      const filename = `${hostname}_${timestamp}.png`;
      const filepath = path.join(this.screenshotDir, filename);

      console.log(`正在截图: ${filename} (${width}x${height})`);

      await page.screenshot({
        path: filepath,
        fullPage: options.fullPage !== false,
        type: "png",
        // quality: 100,
      });

      console.log(`截图已保存: ${filepath}`);

      // 提取页面文字内容并保存为TXT文件
      const textContent = await page.evaluate(() => {
        // 获取主要内容的文本
        const getCleanText = (element) => {
          // 移除脚本和样式标签
          const scripts = element.querySelectorAll('script, style, noscript');
          scripts.forEach(script => script.remove());
          
          // 获取文本内容
          return element.innerText || element.textContent || '';
        };

        // 尝试获取主要内容区域的文本
        let content = '';
        
        // 优先选择主要内容区域
        const mainSelectors = [
          'main',
          'article',
          '[role="main"]',
          '.content',
          '#content',
          '.main-content',
          '.post-content',
          '.entry-content',
          '.article-content'
        ];
        
        let foundContent = false;
        for (const selector of mainSelectors) {
          const element = document.querySelector(selector);
          if (element) {
            content = getCleanText(element);
            foundContent = true;
            break;
          }
        }
        
        // 如果没有找到主要内容区域，使用body
        if (!foundContent || !content.trim()) {
          content = getCleanText(document.body);
        }
        
        // 清理文本内容
        content = content
          .replace(/\n\s*\n/g, '\n') // 移除多余空行
          .replace(/\t+/g, ' ') // 将制表符替换为空格
          .replace(/\s+/g, ' ') // 合并多个空格
          .trim();
        
        // 获取页面标题和URL
        const title = document.title || '无标题';
        const url = window.location.href;
        
        return {
          title,
          url,
          content,
          extractedAt: new Date().toISOString()
        };
      });

      // 创建TXT文件内容
      const txtContent = [
        `标题: ${textContent.title}`,
        `链接: ${textContent.url}`,
        `提取时间: ${textContent.extractedAt}`,
        '================================================',
        '',
        textContent.content
      ].join('\n');

      // 生成TXT文件名
      const txtFilename = `${hostname}_${timestamp}.txt`;
      const txtFilepath = path.join(this.screenshotDir, txtFilename);
      
      fs.writeFileSync(txtFilepath, txtContent, 'utf8');
      console.log(`文本内容已保存: ${txtFilepath}`);

      return {
        screenshotPath: filepath,
        textPath: txtFilepath
      };
    } catch (error) {
      console.error("截图失败:", error.message);
      throw error;
    } finally {
      await page.close();
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

// 命令行接口
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log("使用方法: node screenshot.js <URL> [选项]");
    console.log("选项:");
    console.log("  --width <像素>    设置截图宽度 (默认: 750)");
    console.log("  --height <像素>   设置截图高度 (默认: 1080)");
    console.log("  --full-page       截取整个页面 (默认: true)");
    console.log("  --no-full-page    仅截取当前视口");
    return;
  }

  const url = args[0];

  if (!url.startsWith("http")) {
    console.error("错误: 请提供有效的URL (以 http:// 或 https:// 开头)");
    return;
  }

  const options = {};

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
        i--; // 因为这是一个布尔标志，没有值
        break;
    }
  }

  const tool = new ScreenshotTool();

  try {
    const result = await tool.takeScreenshot(url, options);
    console.log("任务完成:");
    console.log("- 截图文件:", result.screenshotPath);
    console.log("- 文本文件:", result.textPath);
  } catch (error) {
    console.error("发生错误:", error.message);
  } finally {
    await tool.close();
  }
}

// 交互式模式
async function interactiveMode() {
  const readline = require("readline");
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const tool = new ScreenshotTool();

  console.log("=== 无头浏览器截图工具 ===\n");

  const askForUrl = () => {
    rl.question("请输入网页链接 (或输入 exit 退出): ", async (url) => {
      if (url.toLowerCase() === "exit") {
        await tool.close();
        rl.close();
        return;
      }

      if (!url.trim()) {
        console.log("请输入有效的URL");
        askForUrl();
        return;
      }

      if (!url.startsWith("http")) {
        console.log("错误: URL必须以 http:// 或 https:// 开头");
        askForUrl();
        return;
      }

      try {
        const result = await tool.takeScreenshot(url);
        console.log("任务完成:");
        console.log("- 截图文件:", result.screenshotPath);
        console.log("- 文本文件:", result.textPath);
      } catch (error) {
        console.error("截图失败:", error.message);
      }

      askForUrl();
    });
  };

  rl.on("close", async () => {
    await tool.close();
    console.log("\n工具已关闭");
    process.exit(0);
  });

  askForUrl();
}

// 根据运行方式决定模式
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);

  if (args.length > 0) {
    // 命令行模式
    main();
  } else {
    // 交互式模式
    interactiveMode();
  }
}

export default ScreenshotTool;
