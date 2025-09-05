import http from 'k6/http';
import { check, sleep } from 'k6';

const TARGET = __ENV.TARGET_URL || 'http://localhost:3000/api/ping';
const METHOD = (__ENV.METHOD || 'GET').toUpperCase();
const PAYLOAD = __ENV.PAYLOAD || '';
const HEADERS = __ENV.HEADERS ? JSON.parse(__ENV.HEADERS) : {
  'Content-Type': 'application/json',
};

export const options = {
  discardResponseBodies: true,
  thresholds: {
    http_req_failed: ['rate<=0.001'], // ≤ 0.1%
    http_req_duration: ['p(95)<=150', 'p(99)<=300'],
  },
  scenarios: {
    steady: {
      executor: 'constant-arrival-rate',
      rate: Number(__ENV.RATE || 300),
      timeUnit: '1s',
      duration: __ENV.DURATION || '60s',
      preAllocatedVUs: Number(__ENV.VUS || 50),
      maxVUs: Number(__ENV.MAX_VUS || 200),
    },
  },
};

export default function () {
  let res;
  switch (METHOD) {
    case 'GET':
      res = http.get(TARGET, { headers: HEADERS });
      break;
    case 'POST':
      res = http.post(TARGET, PAYLOAD, { headers: HEADERS });
      break;
    case 'PUT':
      res = http.put(TARGET, PAYLOAD, { headers: HEADERS });
      break;
    case 'PATCH':
      res = http.patch(TARGET, PAYLOAD, { headers: HEADERS });
      break;
    case 'DELETE':
      res = http.del(TARGET, null, { headers: HEADERS });
      break;
    default:
      res = http.request(METHOD, TARGET, PAYLOAD, { headers: HEADERS });
  }
  check(res, {
    'status es 2xx': (r) => r.status >= 200 && r.status < 300,
  });
  sleep(0.001);
}