/* eslint-disable @typescript-eslint/no-require-imports */
const { createProxyMiddleware } = require("http-proxy-middleware");

const apiUrl = process.env.REACT_APP_API_BASE_URL;
if (apiUrl) {
  module.exports = function (app) {
    app.use(
      "/api",
      createProxyMiddleware({
        target: `${process.env.REACT_APP_API_BASE_URL}/api`,
        changeOrigin: true,
        secure: false,
      })
    );
  };
}
