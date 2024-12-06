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
  module: {
    rules: [
      {
        test: /\.js$/,
        include: path.resolve('src'),
        use: [
          {
            loader: 'thread-loader',
            // loaders with equal options will share worker pools
            options: {
              // the number of spawned workers, defaults to (number of cpus - 1) or
              // fallback to 1 when require('os').cpus() is undefined
              workers: 5,

              // number of jobs a worker processes in parallel
              // defaults to 20
              workerParallelJobs: 100,

              // additional node.js arguments
              workerNodeArgs: ['--max-old-space-size=32768'],

              // Allow to respawn a dead worker pool
              // respawning slows down the entire compilation
              // and should be set to false for development
              poolRespawn: false,

              // timeout for killing the worker processes when idle
              // defaults to 500 (ms)
              // can be set to Infinity for watching builds to keep workers alive
              poolTimeout: 2000,

              // number of jobs the poll distributes to the workers
              // defaults to 200
              // decrease of less efficient but more fair distribution
              poolParallelJobs: 100,

              // name of the pool
              // can be used to create different pools with elsewise identical options
              name: 'my-pool',
            },
          },
          // your expensive loader (e.g babel-loader)
        ],
      },
    ],
  },
  optimization: {
    minimize: true,
    minimizer: [new TerserPlugin({
      terserOptions: {
        compress: {
          drop_console: true, // Remove console statements
          drop_debugger: true, // Remove debugger statements
          ecma: 2020, // Specify ECMAScript version
          warnings: false, // Suppress warnings
          passes: 2, // Number of times to run compress
          cache: true, // Enables caching
          parallel: true, // Run in parallel threads
        },
        mangle: {
          safari10: true, // Workaround for Safari 10/11 bugs
        },
        output: {
          comments: false, // Remove comments
        },
      },
      extractComments: false, // Do not extract comments to a separate file
    })],
  },
  plugins: [
    new WebpackObfuscator({
      rotateStringArray: true
    }),
    new BundleAnalyzerPlugin({
      analyzerMode: 'static', // Generates a static HTML file with the bundle report
      openAnalyzer: false, // Set to true to automatically open the report in the browser
    }),
    new MomentLocalesPlugin({
      localesToKeep: ['en-IN', 'en'],
      ignoreInvalidLocales: true
    }),
  ]
};
