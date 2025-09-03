# webpage_ai_summary - Web Screenshot and AI Analysis Tool

A powerful webpage screenshot and text analysis tool with integrated AI summarization capabilities.

## 🚀 Features

- ✅ **Web Screenshots** - Support full page screenshots and custom dimensions
- ✅ **Text Extraction** - Intelligent extraction of main webpage content
- ✅ **AI Summarization** - Structured text summarization using DeepSeek AI
- ✅ **Image Optimization** - Support for lazy-loaded images with complete loading
- ✅ **Batch Processing** - Support both CLI and interactive modes

## 📦 Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the environment template:

```bash
cp .env.example .env
```

Edit `.env` file and add your API key:

```bash
# DeepSeek API Configuration
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# Optional: Screenshot Configuration
DEFAULT_WIDTH=750
DEFAULT_HEIGHT=1080
SCREENSHOT_TIMEOUT=45000
```

### 3. Get DeepSeek API Key

1. Visit [DeepSeek Platform](https://platform.deepseek.com/)
2. Register account and get API key
3. Put key in `.env` file

## 🎯 Usage

### 📱 Basic Screenshots

```bash
# Screenshot and extract text
node screenshot.js https://example.com

# Custom dimensions screenshot
node screenshot.js https://example.com --width 1200 --height 800

# Screenshot current viewport only
node screenshot.js https://example.com --no-full-page
```

### 🔍 Complete Analysis

```bash
# Screenshot + text extraction + AI summary
node analyze.js https://example.com

# Skip AI summary
node analyze.js https://example.com --no-summary
```

### 📝 Summarize Existing Text

```bash
# AI summary for existing text file
node summarize.js ./screenshots/example.com_2024-01-01T12-00-00-000Z.txt
```

### 🔄 Interactive Mode

```bash
# Start interactive mode
node screenshot.js

# Then enter URL when prompted
请输入网页链接 (或输入 exit 退出): https://example.com
```

## 📂 Output Files

All output files are saved in `./screenshots/` directory:

```
screenshots/
├── example.com_2024-01-01T12-00-00-000Z.png    # Screenshot file
├── example.com_2024-01-01T12-00-00-000Z.txt    # Extracted text content
└── summaries/
    └── example.com_2024-01-01T12-00-00-000Z_summary.txt  # AI summary
```

## ⚙️ Configuration Options

### Screenshot Parameters

| Parameter        | Default | Description                   |
| ---------------- | ------- | ----------------------------- |
| `--width`        | 750     | Screenshot width (pixels)     |
| `--height`       | 1080    | Screenshot height (pixels)    |
| `--full-page`    | true    | Capture entire page           |
| `--no-full-page` | false   | Capture current viewport only |

### Environment Variables

| Variable             | Default | Description                      |
| -------------------- | ------- | -------------------------------- |
| `DEEPSEEK_API_KEY`   | -       | DeepSeek API key (required)      |
| `DEFAULT_WIDTH`      | 750     | Default screenshot width         |
| `DEFAULT_HEIGHT`     | 1080    | Default screenshot height        |
| `SCREENSHOT_TIMEOUT` | 45000   | Page load timeout (milliseconds) |

## 🛠️ Tech Stack

- **Node.js** - Backend runtime environment
- **Puppeteer** - Headless browser control
- **OpenAI SDK** - AI API calls
- **DeepSeek** - Text analysis and summarization
- **ES Modules** - Modern JavaScript module system

## 🚨 Security Notes

1. **API Key Security**:

   - Never commit `.env` file to version control
   - Use `.gitignore` to ignore sensitive files

2. **Network Requirements**:

   - Stable internet connection required
   - Some websites may need longer loading time

3. **Resource Limits**:
   - Large pages may require more memory
   - Batch processing recommended for many URLs

## 🔧 Troubleshooting

### Common Errors

1. **API Key Error**

   ```
   Error: DEEPSEEK_API_KEY environment variable is required
   ```

   **Solution**: Check `.env` file configuration

2. **Network Timeout**

   ```
   Error: net::ERR_CONNECTION_TIMED_OUT
   ```

   **Solution**: Increase `SCREENSHOT_TIMEOUT` or check network connection

3. **Module Import Error**
   ```
   Error: Cannot use import statement outside a module
   ```
   **Solution**: Ensure Node.js 14+ version is used

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🤝 Contributing

Welcome to submit Issues and Pull Requests to improve this project!
