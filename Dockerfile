FROM golang:1.20-alpine as builder
WORKDIR /app
COPY . .
RUN go build -o rate-limiter ./cmd/server

FROM alpine:3.18
WORKDIR /root/
COPY --from=builder /app/rate-limiter .
EXPOSE 8080
CMD ["./rate-limiter"]