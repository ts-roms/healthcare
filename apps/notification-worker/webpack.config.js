const { NxAppWebpackPlugin } = require("@nx/webpack/app-plugin");
const { join } = require("path");

module.exports = {
  output: {
    path: join(__dirname, "dist"),
    clean: true,
    ...(process.env.NODE_ENV !== "production" && {
      devtoolModuleFilenameTemplate: "[absolute-resource-path]",
    }),
  },
  plugins: [
    new NxAppWebpackPlugin({
      target: "node",
      compiler: "tsc",
      main: "./src/main.ts",
      tsConfig: "./tsconfig.app.json",
      assets: ["./src/assets"],
      optimization: false,
      outputHashing: "none",
      // The self-hosted image build (infrastructure/self-host) sets NX_GENERATE_PACKAGE_JSON=true: the bundle then comes with
      // a package.json and lockfile of the npm packages it loads at runtime, so the image installs only those.
      generatePackageJson: process.env.NX_GENERATE_PACKAGE_JSON === "true",
      sourceMap: true,
    }),
  ],
};
