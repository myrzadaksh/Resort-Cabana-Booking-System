const request = require('supertest');
const app = require('../server');
const fs = require('fs');
const path = require('path');

describe('Resort Cabana Booking API', () => {
  describe('GET /api/map', () => {
    test('should return map with grid, width, height, and legend', async () => {
      const response = await request(app).get('/api/map');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('grid');
      expect(response.body).toHaveProperty('width');
      expect(response.body).toHaveProperty('height');
      expect(response.body).toHaveProperty('legend');
      expect(Array.isArray(response.body.grid)).toBe(true);
      expect(response.body.width).toBeGreaterThan(0);
      expect(response.body.height).toBeGreaterThan(0);
    });

    test('map should contain cabanas with booked flag', async () => {
      const response = await request(app).get('/api/map');
      const grid = response.body.grid;
      let foundCabana = false;
      grid.forEach(row => {
        row.forEach(cell => {
          if (cell.type === 'W') {
            foundCabana = true;
            expect(cell).toHaveProperty('booked');
            expect(typeof cell.booked).toBe('boolean');
          }
        });
      });
      expect(foundCabana).toBe(true);
    });
  });

  describe('GET /api/guests', () => {
    test('should return list of guests', async () => {
      const response = await request(app).get('/api/guests');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('room');
      expect(response.body[0]).toHaveProperty('name');
    });
  });

  describe('POST /api/validate-guest', () => {
    test('should validate correct room and name', async () => {
      const response = await request(app)
        .post('/api/validate-guest')
        .send({ room: '101', name: 'Alice Smith' });
      expect(response.status).toBe(200);
      expect(response.body.valid).toBe(true);
    });

    test('should reject incorrect name for room', async () => {
      const response = await request(app)
        .post('/api/validate-guest')
        .send({ room: '101', name: 'Wrong Name' });
      expect(response.status).toBe(200);
      expect(response.body.valid).toBe(false);
    });

    test('should reject non-existent room', async () => {
      const response = await request(app)
        .post('/api/validate-guest')
        .send({ room: '999', name: 'Test' });
      expect(response.status).toBe(200);
      expect(response.body.valid).toBe(false);
    });

    test('should be case-insensitive for name', async () => {
      const response = await request(app)
        .post('/api/validate-guest')
        .send({ room: '101', name: 'alice smith' });
      expect(response.status).toBe(200);
      expect(response.body.valid).toBe(true);
    });
  });

  describe('POST /api/book-cabana', () => {
    test('should book cabana with valid credentials', async () => {
      const response = await request(app)
        .post('/api/book-cabana')
        .send({ cabanasId: '11-2', room: '101', name: 'Alice Smith' });
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    test('should reject booking with invalid room', async () => {
      const response = await request(app)
        .post('/api/book-cabana')
        .send({ cabanasId: '11-2', room: '999', name: 'Test' });
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should reject booking with wrong name', async () => {
      const response = await request(app)
        .post('/api/book-cabana')
        .send({ cabanasId: '11-3', room: '101', name: 'Wrong Name' });
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should prevent double booking', async () => {
      const cabanasId = '11-4';
      const room = '102';
      const name = 'Bob Jones';

      // First booking should succeed
      const response1 = await request(app)
        .post('/api/book-cabana')
        .send({ cabanasId, room, name });
      expect(response1.status).toBe(200);

      // Second booking should fail
      const response2 = await request(app)
        .post('/api/book-cabana')
        .send({ cabanasId, room: '103', name: 'Carol White' });
      expect(response2.status).toBe(400);
      expect(response2.body.error).toContain('already been booked');
    });
  });

  describe('GET /', () => {
    test('should serve index.html', async () => {
      const response = await request(app).get('/');
      expect(response.status).toBe(200);
      expect(response.text).toContain('Resort Cabana Booking');
    });
  });
});
