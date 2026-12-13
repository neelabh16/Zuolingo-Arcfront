const rawOrigin = process.env.API_ORIGIN || "http://127.0.0.1:8013";
const origin = rawOrigin.startsWith("http")
  ? rawOrigin
  : rawOrigin.includes(".")
    ? `https://${rawOrigin}`
    : `http://${rawOrigin}`;
export default {
  async rewrites() {
    return [{ source: "/api/:path*", destination: origin + "/api/:path*" }];
  },
  devIndicators: false,
};
