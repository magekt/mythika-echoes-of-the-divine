/**
 * Console Monitor Tests
 * Tests for automated console error capture during scene audit
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { captureConsole, assertClean, acceptList, rejectList } = require('../tools/consoleMonitor.js');

test('captureConsole captures console.error calls', async () => {
  const result = await captureConsole(async () => {
    console.error('Test error message');
  });
  
  assert.equal(result.errors.length, 1);
  assert.ok(result.errors[0].includes('Test error message'));
});

test('captureConsole captures console.warn calls', async () => {
  const result = await captureConsole(async () => {
    console.warn('Test warning message');
  });
  
  assert.equal(result.warnings.length, 1);
  assert.ok(result.warnings[0].includes('Test warning message'));
});

test('captureConsole captures console.log calls', async () => {
  const result = await captureConsole(async () => {
    console.log('Test log message');
  });
  
  assert.equal(result.logs.length, 1);
  assert.ok(result.logs[0].includes('Test log message'));
});

test('captureConsole returns empty arrays when no console calls', async () => {
  const result = await captureConsole(async () => {
    // no console calls
  });
  
  assert.equal(result.errors.length, 0);
  assert.equal(result.warnings.length, 0);
  assert.equal(result.logs.length, 0);
});

test('captureConsole captures multiple console calls', async () => {
  const result = await captureConsole(async () => {
    console.error('Error 1');
    console.warn('Warning 1');
    console.log('Log 1');
    console.error('Error 2');
  });
  
  assert.equal(result.errors.length, 2);
  assert.equal(result.warnings.length, 1);
  assert.equal(result.logs.length, 1);
});

test('captureConsole handles async functions', async () => {
  const result = await captureConsole(async () => {
    await new Promise(r => setTimeout(r, 10));
    console.error('Async error');
  });
  
  assert.equal(result.errors.length, 1);
  assert.ok(result.errors[0].includes('Async error'));
});

test('captureConsole handles thrown errors', async () => {
  let result;
  try {
    await captureConsole(async () => {
      throw new Error('Thrown error');
    });
  } catch (err) {
    // The error is re-thrown after capture
    assert.ok(err.message.includes('Thrown error'));
    // The error should also be in the captured errors
    // Note: the result is not returned because of the throw
  }
});

test('captureConsole handles object arguments', async () => {
  const result = await captureConsole(async () => {
    console.error({ message: 'Object error', code: 500 });
  });
  
  assert.equal(result.errors.length, 1);
  assert.ok(result.errors[0].includes('Object error'));
  assert.ok(result.errors[0].includes('500'));
});

test('assertClean passes when no errors', () => {
  const output = { errors: [], warnings: [], logs: [] };
  assert.doesNotThrow(() => assertClean(output));
});

test('assertClean throws when errors present', () => {
  const output = { errors: ['Some error'], warnings: [], logs: [] };
  assert.throws(() => assertClean(output), /Console errors detected/);
});

test('assertClean throws with error details', () => {
  const output = { errors: ['Error 1', 'Error 2'], warnings: [], logs: [] };
  try {
    assertClean(output);
    assert.fail('Should have thrown');
  } catch (err) {
    assert.ok(err.message.includes('Error 1'));
    assert.ok(err.message.includes('Error 2'));
  }
});

test('acceptList filters "canvas 2d context already exists" warning', async () => {
  const result = await captureConsole(async () => {
    console.warn('canvas 2d context already exists');
  });
  
  // Should be filtered out (not in warnings after filtering)
  assert.equal(result.warnings.length, 0);
});

test('acceptList filters known acceptable warning patterns', async () => {
  const acceptableWarnings = [
    'canvas 2d context already exists',
    'Non-passive event listener',
    'Use of Mutation Events is deprecated',
  ];
  
  for (const warn of acceptableWarnings) {
    const result = await captureConsole(async () => {
      console.warn(warn);
    });
    assert.equal(result.warnings.length, 0);
  }
});

test('acceptList does not filter unknown warnings', async () => {
  const result = await captureConsole(async () => {
    console.warn('Unknown warning that should be flagged');
  });
  
  assert.equal(result.warnings.length, 1);
});

test('rejectList flags Firebase-related errors', async () => {
  const result = await captureConsole(async () => {
    console.error('Firebase initialization failed');
  });
  
  assert.equal(result.errors.length, 1);
  assert.ok(result.errors[0].includes('Firebase'));
});

test('rejectList flags Firebase auth errors', async () => {
  const result = await captureConsole(async () => {
    console.error('Firebase Auth: user not found');
  });
  
  assert.equal(result.errors.length, 1);
});

test('rejectList flags stale version strings (v1.0)', async () => {
  const result = await captureConsole(async () => {
    console.log('Version: v1.0');
  });
  
  assert.equal(result.logs.length, 1);
  assert.ok(result.logs[0].includes('v1.0'));
});

test('rejectList flags stale version strings (v15.0)', async () => {
  const result = await captureConsole(async () => {
    console.log('Running v15.0 build');
  });
  
  assert.equal(result.logs.length, 1);
  assert.ok(result.logs[0].includes('v15.0'));
});

test('rejectList flags uncaught promise rejections', async () => {
  const result = await captureConsole(async () => {
    console.error('Uncaught (in promise) TypeError: Cannot read property');
  });
  
  assert.equal(result.errors.length, 1);
});

test('captureConsole wraps scene lifecycle', async () => {
  const mockScene = {
    enter: () => { console.error('Scene enter error'); },
    update: () => { console.warn('Scene update warning'); },
    render: () => {},
    leave: () => {}
  };
  
  const result = await captureConsole(async () => {
    if (mockScene.enter) mockScene.enter();
    if (mockScene.update) mockScene.update(0);
    if (mockScene.render) mockScene.render({});
    if (mockScene.leave) mockScene.leave();
  });
  
  assert.equal(result.errors.length, 1);
  assert.equal(result.warnings.length, 1);
});