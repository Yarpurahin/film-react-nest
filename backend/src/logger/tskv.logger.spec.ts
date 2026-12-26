import { TSKVLogger } from './tskv.logger';

describe('TSKVLogger', () => {
  const logger = new TSKVLogger();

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
        `level=${level}\tmessage=test\toptionalParams=["context",1]`,
      );
    },
  );

  it('экранирует разделители и обратную косую черту внутри сообщения', () => {
    expect(logger.formatMessage('log', 'a\tb\nc\rd\\e')).toBe(
      'level=log\tmessage=a\\tb\\nc\\rd\\\\e\toptionalParams=[]',
    );
  });
});
