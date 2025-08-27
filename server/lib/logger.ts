import pino from "pino";

export const logger = pino({ 
  level: process.env.LOG_LEVEL || "info",
  // Simple development logging without pino-pretty dependency
  ...(process.env.NODE_ENV === 'development' && {
    transport: {
      target: 'pino/file',
      options: { destination: 1 } // stdout
    }
  })
});