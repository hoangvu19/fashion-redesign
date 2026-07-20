const request = require('supertest');
const { createApplication } = require('../../src/main/app');

describe('GET /health', () => {
  let app;

  beforeAll(async () => {
    app = await createApplication();
  });

  test('trả về trạng thái UP', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe('UP');
  });
});
