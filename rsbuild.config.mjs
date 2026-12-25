import { defineConfig, loadEnv } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

const { publicVars, parsed } = loadEnv({ prefixes: ["REACT_APP_"] });

const isDev = process.env.NODE_ENV !== "production";

const htmlEntries = isDev
  ? {
      index: {
        import: "./src/options.js",
        html: true,
      },
      options: {
        import: "./src/options.js",
        html: true,
      },
      popup: {
        import: "./src/popup.js",
        html: true,
      },
    }
  : {
      options: {
        import: "./src/options.js",
        html: true,
      },
      popup: {
        import: "./src/popup.js",
        html: true,
      },
    };

export default defineConfig({
  plugins: [pluginReact()],
  source: {
    entry: {
      ...htmlEntries,
      background: {
        import: "./src/background.js",
        html: false,
      },
      content: {
        import: "./src/content.js",
        html: false,
      },
      "injector-subtitle": {
        import: "./src/injector-subtitle.js",
        html: false,
      },
      "injector-shadowroot": {
        import: "./src/injector-shadowroot.js",
        html: false,
      },
    },
    define: {
      ...publicVars,
      "process.env.REACT_APP_CLIENT": JSON.stringify(
        process.env.REACT_APP_CLIENT || "chrome"
      ),
      "process.env.REACT_APP_VERSION": JSON.stringify(
        process.env.REACT_APP_VERSION || parsed.REACT_APP_VERSION || ""
      ),
      "process.env": JSON.stringify({
        ...parsed,
        NODE_ENV: process.env.NODE_ENV || "production",
        REACT_APP_CLIENT: process.env.REACT_APP_CLIENT || "chrome",
        REACT_APP_VERSION:
          process.env.REACT_APP_VERSION || parsed.REACT_APP_VERSION || "",
      }),
    },
  },
  html: {
    template: "./public/index.html",
    mountId: "root",
  },
  output: {
    distPath: {
      root: process.env.BUILD_PATH || "build/chrome",
      js: "",
      css: "css",
      image: "media",
      font: "media",
      media: "media",
      svg: "media",
    },
    filename: {
      js: "[name].js",
      css: "[name].css",
    },
    filenameHash: false,
    legalComments: "none",
    sourceMap: {
      js: false,
      css: false,
    },
  },
  server: {
    port: Number(process.env.PORT) || 3000,
    publicDir: {
      name: "public",
      copyOnBuild: true,
    },
  },
  tools: {
    rspack: (config) => {
      config.optimization = config.optimization || {};
      config.optimization.splitChunks = false;
      config.optimization.runtimeChunk = false;
      return config;
    },
  },
});
