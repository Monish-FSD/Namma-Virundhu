import { Buffer } from 'node:buffer'
import process from 'node:process'
import { ApiError, MAX_BODY_BYTES } from './razorpayApi.js'

const jsonResponse = (statusCode, body, headers = {}) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  },
  body: JSON.stringify(body),
})

export const createNetlifyJsonHandler = (operation, env = process.env) => async (event) => {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Use POST for this Razorpay API route.' }, { Allow: 'POST' })
  }

  const rawBody = typeof event.body === 'string' ? event.body : ''
  const bodyText = event.isBase64Encoded
    ? Buffer.from(rawBody, 'base64').toString('utf8')
    : rawBody
  if (Buffer.byteLength(bodyText, 'utf8') > MAX_BODY_BYTES) {
    return jsonResponse(413, { error: 'Request is too large.' })
  }

  let body
  try {
    body = JSON.parse(bodyText)
  } catch {
    return jsonResponse(400, { error: 'Request body must be a valid JSON object.' })
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse(400, { error: 'Request body must be a JSON object.' })
  }

  try {
    return jsonResponse(200, await operation(body, env))
  } catch (error) {
    if (error instanceof ApiError) {
      return jsonResponse(error.status, { error: error.message })
    }
    console.error('Razorpay test API request failed:', error)
    return jsonResponse(502, { error: 'Razorpay test payment could not be completed.' })
  }
}
