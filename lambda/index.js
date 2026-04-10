const Alexa = require('ask-sdk-core');

const COMMON_STREAM = 'https://stream-lazyradio.creativedork.com';

const STATIONS = {
  fifties: {
    name: 'Terrys Fifties',
    stream: 'https://stream-mmr.creativedork.com',
    aliases: ['50s', '50', 'fifties', '50s station', '50 station'],
  },
  sixties: {
    name: 'Terrys Sixties',
    stream: 'https://stream-mmr60s.creativedork.com',
    aliases: ['60s', '60', 'sixties', '60s station', '60 station'],
  },
  seventies: {
    name: 'Terrys Seventies',
    stream: 'https://stream-mmr70s.creativedork.com',
    aliases: ['70s', '70', 'seventies', '70s station', '70 station'],
  },
  eighties: {
    name: 'Terrys Eighties',
    stream: 'https://stream-mmr80s.creativedork.com',
    aliases: ['80s', '80', 'eighties', '80s station', '80 station'],
  },
  nineties: {
    name: 'Terrys Nineties',
    stream: 'https://stream-lazyradio.creativedork.com',
    aliases: ['90s', '90', 'nineties', '90s station', '90 station'],
  },
  noughties: {
    name: 'Terrys Noughties',
    stream: 'https://stream-herewardgold.creativedork.com',
    aliases: ['00s', '00', 'noughties', 'naughties', 'two thousands', '2000s', '2000'],
  },
  tens: {
    name: 'Terrys Tens',
    stream: 'https://stream-herewardhits.creativedork.com',
    aliases: ['10s', '10', 'tens', 'twenty tens', '2010s', '2010'],
  },
  twenties: {
    name: 'Terrys Twenties',
    stream: 'https://stream-mazoozie.creativedork.com',
    aliases: ['20s', '20', 'twenties', '2020s', '2020'],
  },
};

function findStationKey(slotValue) {
  const value = (slotValue || '').toLowerCase().trim();
  if (!value) return null;

  for (const [key, station] of Object.entries(STATIONS)) {
    if (station.aliases.some((alias) => value.includes(alias))) {
      return key;
    }
  }

  return null;
}

function getStationPrompt() {
  return 'You can say play fifties, play sixties, play seventies, play eighties, play nineties, play noughties, play tens, or play twenties';
}

const LaunchHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type === 'LaunchRequest';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak(`Welcome to Lazy Radio! ${getStationPrompt()}`)
      .reprompt(getStationPrompt())
      .withSimpleCard('Lazy Radio', 'play fifties, play sixties, play seventies, play eighties, play nineties, play noughties, play tens, or play twenties')
      .getResponse();
  },
};

const OpenStationHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type === 'IntentRequest' &&
      handlerInput.requestEnvelope.request.intent.name === 'OpenStationIntent';
  },
  handle(handlerInput) {
    const slotValue = handlerInput.requestEnvelope.request.intent.slots.Station.value || '';
    const key = findStationKey(slotValue);

    if (!key) {
      return handlerInput.responseBuilder
        .speak(`I couldn't find that station. ${getStationPrompt()}`)
        .reprompt(getStationPrompt())
        .getResponse();
    }

    const station = STATIONS[key];

    return handlerInput.responseBuilder
      .speak(`Starting ${station.name}. Enjoy!`)
      .addDirective({
        type: 'AudioPlayer.Play',
        playBehavior: 'REPLACE_ALL',
        audioItem: {
          stream: {
            token: key,
            url: station.stream,
            offsetInMilliseconds: 0,
          },
          metadata: {
            title: station.name,
            subtitle: 'Lazy Radio',
          },
        },
      })
      .getResponse();
  },
};

const StopHandler = {
  canHandle(handlerInput) {
    const name = handlerInput.requestEnvelope.request.intent && handlerInput.requestEnvelope.request.intent.name;
    return handlerInput.requestEnvelope.request.type === 'IntentRequest' &&
      (name === 'AMAZON.StopIntent' || name === 'AMAZON.CancelIntent' || name === 'AMAZON.PauseIntent');
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .addDirective({ type: 'AudioPlayer.Stop' })
      .speak(`Stopped. Do you want to listen again? ${getStationPrompt()}`)
      .reprompt(getStationPrompt())
      .getResponse();
  },
};

const HelpHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type === 'IntentRequest' &&
      handlerInput.requestEnvelope.request.intent.name === 'AMAZON.HelpIntent';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak(getStationPrompt())
      .reprompt(getStationPrompt())
      .getResponse();
  },
};

const AudioPlayerHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type.startsWith('AudioPlayer.');
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const SessionEndedHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type === 'SessionEndedRequest';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const ErrorHandler = {
  canHandle() { return true; },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak('Sorry, something went wrong. Please try again.')
      .getResponse();
  },
};

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchHandler,
    OpenStationHandler,
    StopHandler,
    HelpHandler,
    AudioPlayerHandler,
    SessionEndedHandler,
  )
  .addErrorHandlers(ErrorHandler)
  .lambda();
