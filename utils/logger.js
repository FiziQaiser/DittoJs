const { createLogger, transports, format } = require("winston");
const { Logtail } = require("@logtail/node");
const { LogtailTransport } = require("@logtail/winston");
require("dotenv").config();

// ------------------ Logtail ------------------ //
const logtail = new Logtail(process.env.BETTER_STACK_TOKEN, {
  endpoint: process.env.BETTER_STACK_INGESTING_HOST,
});

// ------------------ Shared Helpers ------------------ //
const buildPrintf = (prettyMeta = false) =>
  format.printf(({ timestamp, level, message, stack, ...meta }) => {
    const metaString = Object.keys(meta).length
      ? prettyMeta
        ? `\n${JSON.stringify(meta, null, 2)}`
        : ` ${JSON.stringify(meta)}`
      : "";

    const logMessage = stack || message;

    return `${timestamp} | ${level} | ${logMessage}${metaString}`;
  });

// Uppercase level once globally
const upperCaseLevel = format((info) => {
  info.level = info.level.toUpperCase();
  return info;
});

// Shared timestamp format
const timestampFormat = format.timestamp({
  format: "MM-DD-YYYY HH:mm:ss",
});

// ------------------ Logger ------------------ //
const logger = createLogger({
  level: "info",

  transports: [
    // Better Stack (Structured but clean)
    new LogtailTransport(logtail, {
      format: format.combine(upperCaseLevel(), buildPrintf(false)),
      handleExceptions: true,
      handleRejections: true,
    }),

    // Console (Pretty + Colored)
    new transports.Console({
      format: format.combine(
        timestampFormat,
        upperCaseLevel(),
        format.colorize({ level: true }),
        buildPrintf(true),
      ),
      handleExceptions: true,
      handleRejections: true,
    }),

    // File (Same as console but no color)
    new transports.File({
      filename: "logs/bot.log",
      format: format.combine(
        timestampFormat,
        upperCaseLevel(),
        buildPrintf(true),
      ),
      handleExceptions: true,
      handleRejections: true,
    }),
  ],
});

module.exports = logger;
