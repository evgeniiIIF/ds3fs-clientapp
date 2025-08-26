/* eslint-disable @typescript-eslint/no-require-imports */
const path = require("path");

module.exports = {
  webpack: {
    alias: {
      "@storage": path.resolve(__dirname, "src/modules/storage"),
      "@activityLog": path.resolve(__dirname, "src/modules/activityLog"),
      "@share": path.resolve(__dirname, "src/share"),
      "@UIKit": path.resolve(__dirname, "src/UIKit/index.ts"),
      "@assets": path.resolve(__dirname, "src/assets"),
      "@common": path.resolve(__dirname, "src/common"),
      "@core/layout": path.resolve(__dirname, "src/layout/components"),
      "@core/auth": path.resolve(__dirname, "src/auth"),
      "@core/api": path.resolve(__dirname, "src/api/proxyBase"),
    },
  },
};
