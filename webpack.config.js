const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const srcDir = path.resolve(__dirname, 'src');
const distDir = path.resolve(__dirname, 'dist');

module.exports = (env, argv) => {
  const isDev = argv.mode === 'development';

  return {
    entry: {
      background: path.join(srcDir, 'background/service-worker.js'),
      popup: path.join(srcDir, 'popup/index.jsx'),
      viewer: path.join(srcDir, 'viewer/index.jsx'),
    },
    output: {
      path: distDir,
      filename: (pathData) => {
        if (pathData.chunk.name === 'popup') return 'popup/index.js';
        if (pathData.chunk.name === 'viewer') return 'viewer/index.js';
        return '[name].js';
      },
      clean: true,
    },
    // MV3 service worker 必须单一 bundle，禁止 code splitting
    optimization: {
      splitChunks: false,
      runtimeChunk: false,
    },
    module: {
      rules: [
        {
          test: /\.(js|jsx)$/,
          exclude: /node_modules/,
          use: 'babel-loader',
        },
        {
          test: /\.css$/,
          use: [MiniCssExtractPlugin.loader, 'css-loader'],
        },
      ],
    },
    resolve: {
      extensions: ['.js', '.jsx'],
    },
    plugins: [
      new MiniCssExtractPlugin({
        filename: (pathData) => {
          if (pathData.chunk.name === 'popup')  return 'popup/popup.css';
          if (pathData.chunk.name === 'viewer') return 'viewer/viewer.css';
          return '[name].css';
        },
      }),
      new HtmlWebpackPlugin({
        template: path.join(srcDir, 'popup/index.html'),
        filename: 'popup/index.html',
        chunks: ['popup'],
        inject: false,
      }),
      new HtmlWebpackPlugin({
        template: path.join(srcDir, 'viewer/index.html'),
        filename: 'viewer/index.html',
        chunks: ['viewer'],
        inject: false,
      }),
      new CopyWebpackPlugin({
        patterns: [
          { from: path.join(srcDir, 'manifest.json'), to: distDir },
          {
            from: path.join(srcDir, 'icons'),
            to: path.join(distDir, 'icons'),
            noErrorOnMissing: true,
          },
        ],
      }),
    ],
    devtool: isDev ? 'cheap-source-map' : false,
  };
};
