import http from 'node:http';
import https from 'node:https';
import process from 'node:process';

import dotenv from 'dotenv';

const {
  BYPASS_CORS_DNS: dns = '',
  BYPASS_CORS_HOST: host = '0.0.0.0',
  BYPASS_CORS_PORT: port = 4000,
  BYPASS_CORS_LOGS: logs = 'false',
} = dotenv.config().parsed || {};

const logsEnabled = logs === 'true';

const requestHeadersToExclude = [
  'host',
  'referer',
  'origin',
  'connection',
  'accept-encoding',
  'accept-language',
  'sec-ch-ua',
  'sec-ch-ua-mobile',
  'sec-ch-ua-platform',
  'sec-fetch-site',
  'sec-fetch-dest',
  'sec-fetch-mode',
];

const responseHeadersToExclude = [
  'cache-control',
  'expires',
  'pragma',
  'strict-transport-security',
  'vary',
  'x-content-type-options',
  'x-frame-options',
  'x-xss-protection',
];

const [VPN_IP, VPN_DOMAIN] = dns.split('|');

if (!VPN_IP || !VPN_DOMAIN) {
  console.error('Invalid VPN_HOST format. It should be IP|DOMAIN');

  process.exit(1);
}

const server = http.createServer(async (serverRequest, serverResponse) => {
  const { headers, method = 'GET', url } = serverRequest;

  serverResponse.setHeader('Access-Control-Allow-Origin', '*');
  serverResponse.setHeader('Access-Control-Allow-Methods', '*');
  serverResponse.setHeader('Access-Control-Allow-Headers', '*');

  if (method === 'OPTIONS') {
    serverResponse.writeHead(204);
    serverResponse.end();

    return;
  }

  if (!url) {
    serverResponse.writeHead(400, { 'Content-Type': 'application/json' });
    serverResponse.end(JSON.stringify({ error: 'Missing URL in request' }));

    return;
  }

  try {
    const newHeaders = {
      host: VPN_DOMAIN,
    };

    for (const [key, value] of Object.entries(headers)) {
      if (!requestHeadersToExclude.includes(key)) {
        newHeaders[key] = value;
      }
    }

    const options = {
      hostname: VPN_IP,
      port: 443,
      path: url,
      headers: newHeaders,
      method,
    };

    const proxyReq = https.request(options, (proxyResponse) => {
      const proxyHeaders = { ...proxyResponse.headers };

      for (const key of responseHeadersToExclude) {
        delete proxyHeaders[key];
      }

      if (logsEnabled) {
        const responseChunks: Buffer[] = [];

        proxyResponse.on('data', (chunk: Buffer) => {
          responseChunks.push(chunk);
        });

        proxyResponse.on('end', () => {
          const responseBody = Buffer.concat(responseChunks);

          let body = '';

          try {
            body = proxyResponse.headers['content-type']?.includes('application/json')
              ? JSON.parse(responseBody.toString('utf8'))
              : responseBody.toString('utf8');
          } catch {
            body = `Raw Buffer: ${responseBody}`;
          }

          console.info('----- Response ------');
          console.dir({ statusCode: proxyResponse.statusCode, headers: proxyHeaders, body }, { depth: 8 });
          console.info('---------------------\n');
        });
      }

      proxyResponse.on('error', (error) => {
        console.error({ cause: error.cause, error: error.message, type: 'proxyResponse' });
      });

      serverResponse.writeHead(proxyResponse.statusCode || 500, proxyHeaders);
      proxyResponse.pipe(serverResponse);
    });

    proxyReq.on('error', (error) => {
      console.error({ cause: error.cause, error: error.message, type: 'proxyRequest' });

      serverResponse.writeHead(500, { 'Content-Type': 'application/json' });
      serverResponse.end(JSON.stringify({ cause: error.cause, error: error.message }));
    });

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      if (logsEnabled) {
        const requestChunks: Buffer[] = [];

        serverRequest.on('data', (chunk: Buffer) => {
          requestChunks.push(chunk);
        });

        serverRequest.on('end', () => {
          const requestBody = Buffer.concat(requestChunks);

          let body = '';

          try {
            body = headers['content-type']?.includes('application/json')
              ? JSON.parse(requestBody.toString('utf8'))
              : requestBody.toString('utf8');
          } catch {
            body = `Could not decode request body, logging length: ${requestBody.length} bytes`;
          }

          console.info('\n\n\n\n\n\n\n\n\n------ Request ------');
          console.dir({ method, url: url.toString(), headers: newHeaders, body }, { depth: 8 });
          console.info('---------------------\n');
        });
      }

      serverRequest.pipe(proxyReq);
    } else {
      if (logsEnabled) {
        console.info('\n\n\n\n\n\n\n\n\n------ Request ------');
        console.dir({ method, url: url.toString(), headers: newHeaders }, { depth: 8 });
        console.info('---------------------\n');
      }

      proxyReq.end();
    }
  } catch (error) {
    const { message, cause } = error as Error;

    console.error({ cause, error: message, type: 'serverError' });

    serverResponse.writeHead(400, { 'Content-Type': 'application/json' });
    serverResponse.end(JSON.stringify({ error: message }));
  }
});

server.listen({ host, port }, () => {
  console.info(`CORS Proxy running in ${host}:${port}`);
  console.info(`With ${VPN_DOMAIN} => ${VPN_IP}`);
  console.info(`Logs ${logsEnabled ? 'enabled' : 'disabled'}`);
});
