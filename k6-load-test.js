import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Counter, Trend } from 'k6/metrics';

// Custom metrics
const loginDuration = new Trend('login_duration');
const getTasksDuration = new Trend('get_tasks_duration');
const createTaskDuration = new Trend('create_task_duration');
const updateTaskDuration = new Trend('update_task_duration');
const deleteTaskDuration = new Trend('delete_task_duration');

export const options = {
  vus: 50,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<300', 'p(99)<500'],
    http_req_failed: ['rate<0.01'],
    login_duration: ['p(95)<=300'],
    get_tasks_duration: ['p(95)<=300'],
    create_task_duration: ['p(95)<=300'],
    update_task_duration: ['p(95)<=300'],
    delete_task_duration: ['p(95)<=300'],
  },
};

const BASE_URL = 'http://localhost:3000';

const TOKEN = __ENV.TOKEN || '';

export function setup() {
  if (!TOKEN) {
    const email = `test${Date.now()}@example.com`;
    const password = 'password123';

    http.post(`${BASE_URL}/auth/register`, JSON.stringify({
      email,
      password,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });

    // Login
    const loginRes = http.post(`${BASE_URL}/auth/login`, JSON.stringify({
      email,
      password,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });

    const loginData = JSON.parse(loginRes.body);
    return { token: loginData.access_token };
  }

  return { token: TOKEN };
}

export default function (data) {
  const token = data.token;
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };

  // Test 1: GET /tasks
  group('GET /tasks', () => {
    const res = http.get(`${BASE_URL}/tasks`, { headers });
    getTasksDuration.add(res.timings.duration);
    check(res, {
      'GET /tasks status is 200': (r) => r.status === 200,
      'GET /tasks response time < 300ms': (r) => r.timings.duration < 300,
    });
  });

  sleep(0.5);

  // Test 2: POST /tasks
  group('POST /tasks', () => {
    const res = http.post(`${BASE_URL}/tasks`, JSON.stringify({
      title: `Task ${Date.now()}`,
    }), { headers });
    createTaskDuration.add(res.timings.duration);
    check(res, {
      'POST /tasks status is 201': (r) => r.status === 201,
      'POST /tasks response time < 300ms': (r) => r.timings.duration < 300,
    });

    // Store task ID for update/delete
    if (res.status === 201) {
      const task = JSON.parse(res.body);
      
      sleep(0.3);

      // Test 3: PATCH /tasks/:id
      group('PATCH /tasks/:id', () => {
        const updateRes = http.patch(`${BASE_URL}/tasks/${task.id}`, JSON.stringify({
          status: 'DONE',
        }), { headers });
        updateTaskDuration.add(updateRes.timings.duration);
        check(updateRes, {
          'PATCH /tasks/:id status is 200': (r) => r.status === 200,
          'PATCH /tasks/:id response time < 300ms': (r) => r.timings.duration < 300,
        });
      });

      sleep(0.3);

      // Test 4: DELETE /tasks/:id
      group('DELETE /tasks/:id', () => {
        const deleteRes = http.del(`${BASE_URL}/tasks/${task.id}`, null, { headers });
        deleteTaskDuration.add(deleteRes.timings.duration);
        check(deleteRes, {
          'DELETE /tasks/:id status is 200': (r) => r.status === 200,
          'DELETE /tasks/:id response time < 300ms': (r) => r.timings.duration < 300,
        });
      });
    }
  });

  sleep(1);
}

export function teardown(data) {
  console.log('Load test completed!');
}