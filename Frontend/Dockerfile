FROM node:22-alpine

WORKDIR /app

COPY buglife/package*.json ./
RUN npm ci

COPY buglife/ .
