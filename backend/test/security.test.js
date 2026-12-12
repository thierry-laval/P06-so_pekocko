const assert = require('node:assert/strict');
const test = require('node:test');
const jwt = require('jsonwebtoken');
const Module = require('node:module');

process.env.JWT_SECRET = 'test-secret-that-is-only-used-by-the-tests';

const auth = require('../middleware/auth');
const Sauce = {
  findOne: async () => null,
  updateOne: async () => ({ matchedCount: 0 }),
  deleteOne: async () => ({ deletedCount: 0 })
};
const sauceModelPath = require.resolve('../models/sauce');
const sauceModelModule = new Module(sauceModelPath);
sauceModelModule.filename = sauceModelPath;
sauceModelModule.loaded = true;
sauceModelModule.exports = Sauce;
require.cache[sauceModelPath] = sauceModelModule;
const saucesController = require('../controllers/sauces');

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('auth rejects missing and invalid bearer tokens', () => {
  for (const authorization of [undefined, 'Bearer invalid']) {
    const response = createResponse();
    auth({
      headers: { authorization },
      body: {}
    }, response, () => assert.fail('next should not be called'));
    assert.equal(response.statusCode, 401);
  }
});

test('auth exposes the verified user id to route handlers', () => {
  const userId = 'user-123';
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    algorithm: 'HS256'
  });
  const req = {
    headers: { authorization: `Bearer ${token}` },
    body: {}
  };
  const response = createResponse();
  let nextCalled = false;

  auth(req, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.userId, userId);
});

test('auth accepts requests without a body', () => {
  const token = jwt.sign({ userId: 'user-123' }, process.env.JWT_SECRET, {
    algorithm: 'HS256'
  });
  const response = createResponse();
  let nextCalled = false;

  auth({
    headers: { authorization: `Bearer ${token}` }
  }, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
});

test('modify and delete reject another user without writing or deleting', async () => {
  const originalFindOne = Sauce.findOne;
  const originalUpdateOne = Sauce.updateOne;
  const originalDeleteOne = Sauce.deleteOne;
  const otherUsersSauce = {
    userId: 'owner-123',
    imageUrl: 'http://localhost/images/sauce.jpg'
  };
  let writeCalled = false;

  Sauce.findOne = async () => otherUsersSauce;
  Sauce.updateOne = async () => {
    writeCalled = true;
    return { matchedCount: 1 };
  };
  Sauce.deleteOne = async () => {
    writeCalled = true;
    return { deletedCount: 1 };
  };

  try {
    for (const controller of [saucesController.modifySauce, saucesController.deleteSauce]) {
      const response = createResponse();
      await controller({
        userId: 'attacker-456',
        params: { id: 'sauce-123' },
        body: { name: 'changed' }
      }, response, () => assert.fail('next should not be called'));
      assert.equal(response.statusCode, 403);
    }
    assert.equal(writeCalled, false);
  } finally {
    Sauce.findOne = originalFindOne;
    Sauce.updateOne = originalUpdateOne;
    Sauce.deleteOne = originalDeleteOne;
  }
});
