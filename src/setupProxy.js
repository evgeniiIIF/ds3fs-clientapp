/* eslint-disable @typescript-eslint/no-require-imports */
const { createProxyMiddleware } = require("http-proxy-middleware");

const apiUrl = process.env.REACT_APP_API_BASE_URL;

module.exports = function (app) {
  if (apiUrl) {
    app.use(
      "/api",
      createProxyMiddleware({
        target: `${apiUrl}/api`,
        changeOrigin: true,
        secure: false,
      })
    );
  }
};
