// For more information about this file see https://dove.feathersjs.com/guides/cli/application.html
import { feathers } from '@feathersjs/feathers'
import configuration from '@feathersjs/configuration'
import { koa, rest, bodyParser, errorHandler, parseAuthentication, cors, serveStatic } from '@feathersjs/koa'
import socketio from '@feathersjs/socketio'

import { configurationValidator } from './configuration'
import type { Application } from './declarations'
import { logError } from './hooks/log-error'
import { mysql } from './mysql'
import { services } from './services/index'
import { channels } from './channels'

const app: Application = koa(feathers())

// Load our app configuration (see config/ folder)
app.configure(configuration(configurationValidator))

// Set up Koa middleware
app.use(cors())
app.use(serveStatic(app.get('public')))
app.use(errorHandler())
app.use(parseAuthentication())
app.use(bodyParser())

// Configure services and transports
app.configure(rest())
app.configure(
  socketio({
    cors: {
      origin: app.get('origins')
    }
  })
)


// 2. Add this middleware to target the /hello route
app.use(async (ctx, next) => {
  if (ctx.path === '/hello') {
    ctx.body = 'Its like a web of cheese!';
    return; // Stops execution so it doesn't look for a Feathers service
  } else if (ctx.path === '/Polo') {
    ctx.body = 'Hello Polo World!!';
    console.log('I just said ' + 'Hello Polo!');
  } else if (ctx.path === '/Sandwich') {
    ctx.body = 'I like sandwich';
  } let min = 0;
  let max = 12;
  let nil;

  while (true) {
    nil = Math.floor(Math.random() * (max - min + 1)) + min;

    if (nil > 10) {
      console.log(nil + ": That's pretty good.");
      break; // This stops the loop
    } else {
      console.log(nil + ": Too low, trying again...");
    }
  }


  await next();
});

app.configure(mysql)
app.configure(services)
app.configure(channels)

// Register hooks that run on all service methods
app.hooks({
  around: {
    all: [logError]
  },
  before: {},
  after: {},
  error: {}
})
// Register application setup and teardown hooks here
app.hooks({
  setup: [],
  teardown: []
})

export { app }
