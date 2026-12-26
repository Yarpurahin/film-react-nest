import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  const logger = new JsonLogger();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    ['log', 'log'],
    ['warn', 'warn'],
    ['error', 'error'],
    ['debug', 'debug'],
    ['verbose', 'log'],
    ['fatal', 'error'],
  ] as const)(
    'выводит уровень %s и параметры в console.%s',
    (level, method) => {
      const output = jest.spyOn(console, method).mockImplementation(() => {});
      logger[level]('test', 'context', 1);
      expect(output).toHaveBeenCalledTimes(1);
      expect(output).toHaveBeenCalledWith(
        JSON.stringify({
          level,
          message: 'test',
          optionalParams: ['context', 1],
        }),
      );
    },
  );

  it('сохраняет объект сообщения без дополнительных параметров', () => {
    const message = { count: 2, text: 'a\nb' };
    expect(JSON.parse(logger.formatMessage('log', message))).toEqual({
      level: 'log',
      message,
      optionalParams: [],
    });
  });
});
