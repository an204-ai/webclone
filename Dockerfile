# ==========================================
# Dockerfile cho GoTone SMS (Fullstack)
# ==========================================
FROM node:20-alpine

WORKDIR /app

# Sao chép file cấu hình và cài đặt dependencies
COPY backend/package*.json ./backend/
RUN cd backend && npm install --production

# Sao chép toàn bộ mã nguồn
COPY . .

EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production

WORKDIR /app/backend
CMD ["node", "server.js"]
