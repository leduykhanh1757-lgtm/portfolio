# Lê Duy Khánh - Portfolio

Portfolio cá nhân với Node.js/Express backend, sẵn sàng deploy lên internet.

## Chạy local

```bash
npm install
npm start
```

Mở trình duyệt: `http://localhost:3000`

## Cấu trúc

```
portfolio/
├── server.js           # Express server
├── package.json
├── .gitignore
└── public/
    ├── index.html      # Trang chính
    ├── css/style.css   # Styles
    └── js/main.js      # JavaScript
```

## Deploy lên Render (Miễn phí)

1. Push code lên GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/portfolio.git
   git push -u origin main
   ```

2. Vào [render.com](https://render.com) → Đăng ký → New Web Service

3. Kết nối GitHub repo, cấu hình:
   - Build Command: `npm install`
   - Start Command: `npm start`

4. Click "Create Web Service" → Xong!

## API

| Endpoint | Mô tả |
|----------|-------|
| GET `/api/health` | Health check |
