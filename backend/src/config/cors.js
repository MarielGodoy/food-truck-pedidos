export function corsOptions(corsOrigin) {
  return {
    origin(requestOrigin, done) {
      done(null, Boolean(corsOrigin && requestOrigin === corsOrigin));
    },
    methods: ['GET', 'POST', 'PATCH'],
    allowedHeaders: ['Content-Type'],
    credentials: false,
    optionsSuccessStatus: 204,
  };
}
