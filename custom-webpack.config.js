const WebpackObfuscator = require('webpack-obfuscator');
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
const TerserPlugin = require('terser-webpack-plugin');
const threadLoader = require('thread-loader');
const MomentLocalesPlugin = require('moment-locales-webpack-plugin');
const path = require('path');

threadLoader.warmup(
  {
    // pool options, like passed to loader options
    // must match loader options to boot the correct pool
  },
  [

  ],
);

module.exports = {
  mode: 'production',
  devtool: false,
  cache: { type: 'filesystem' },
  module: {
    rules: [
      {
        test: /\.js$/,
        include: path.resolve('src'),
        exclude: /node_modules/,
        use: [
          {
            loader: 'thread-loader',
            options: {
              workers: 3,
              workerParallelJobs: 50,
              poolTimeout: Infinity,
            },
          },
          {
            loader: 'babel-loader',
            options: {
              cacheDirectory: true,
            },
          },
        ],
      },
    ],
  },
  optimization: {
    minimize: true,
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          compress: { drop_console: true, passes: 2 },
          mangle: { safari10: true },
          output: { comments: false },
        },
        extractComments: false,
        parallel: true,
      }),
    ],
    splitChunks: { chunks: 'all' },
  },
  plugins: [
    new MomentLocalesPlugin({ localesToKeep: ['en-IN', 'en'] }),
    new BundleAnalyzerPlugin({ analyzerMode: 'static', openAnalyzer: false }),
    ...(process.env.NODE_ENV === 'production'
      ? [new WebpackObfuscator({ rotateStringArray: true })]
      : []),
  ],
};

