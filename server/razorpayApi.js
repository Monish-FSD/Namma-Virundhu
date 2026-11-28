import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { menuItems } from '../src/menuData.js'

export const MAX_BODY_BYTES = 16 * 1024
const DELIVERY_FEE_PAISE = 3000
const FREE_DELIVERY_THRESHOLD_PAISE = 49900
const menuPrices = new Map(menuItems.map((item) => [item.id, item.price]))

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const json = (response, status, body) => {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.end(JSON.stringify(body))
}

const readJson = (request) =>
  new Promise((resolve, reject) => {
    let body = ''
    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      body += chunk
      if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
        reject(new ApiError(413, 'Request is too large.'))
        request.destroy()
      }
    })
    request.on('end', () => {
      try {
        const value = JSON.parse(body)
        if (!value || typeof value !== 'object' || Array.isArray(value)) {
          throw new ApiError(400, 'Request body must be a JSON object.')
        }
        resolve(value)
      } catch {
        reject(new ApiError(400, 'Request body must be a valid JSON object.'))
      }
    })
    request.on('error', () => reject(new ApiError(400, 'Could not read the request body.')))
  })

const totalForItems = (items) => {
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    throw new ApiError(400, 'Add at least one valid menu item.')
  }

  return items.reduce((total, item) => {
    const price = menuPrices.get(item?.id)
    if (!price || !Number.isInteger(item?.quantity) || item.quantity < 1 || item.quantity > 999) {
      throw new ApiError(400, 'One or more menu items are invalid.')
    }
    return total + price * item.quantity * 100
  }, 0)
}

const totalForOrder = (items, fulfillmentType) => {
  if (fulfillmentType !== 'dine-in' && fulfillmentType !== 'delivery') {
    throw new ApiError(400, 'Choose dine-in or delivery for this order.')
  }
  const subtotal = totalForItems(items)
  const deliveryFee =
    fulfillmentType === 'delivery' && subtotal < FREE_DELIVERY_THRESHOLD_PAISE
      ? DELIVERY_FEE_PAISE
      : 0
  return subtotal + deliveryFee
}

const getCredentials = (env) => {
  const keyId = env.RAZORPAY_KEY_ID
  const keySecret = env.RAZORPAY_KEY_SECRET

  if (!keyId || !keySecret) {
    throw new ApiError(503, 'Razorpay test keys are not configured for this server.')
  }
  if (!keyId.startsWith('rzp_test_')) {
    throw new ApiError(503, 'This demo accepts Razorpay test keys only. Live payments are disabled.')
  }
  return { keyId, keySecret }
}

const razorpayRequest = async (path, credentials, options = {}) => {
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    ...options,
    headers: {
      Authorization: `Basic ${Buffer.from(`${credentials.keyId}:${credentials.keySecret}`).toString('base64')}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  let result
  try {
    result = await response.json()
  } catch {
    throw new ApiError(502, 'Razorpay returned an unreadable response.')
  }
  if (!response.ok) {
    throw new ApiError(502, 'Razorpay could not complete the test payment request. Check your test keys.')
  }
  return result
}

export const createRazorpayOrder = async (body, env) => {
  const amount = totalForOrder(body.items, body.fulfillmentType)
  const credentials = getCredentials(env)
  const order = await razorpayRequest('/orders', credentials, {
    method: 'POST',
    body: JSON.stringify({
      amount,
      currency: 'INR',
      receipt: `nv_${randomUUID().replaceAll('-', '').slice(0, 24)}`,
    }),
  })

  if (!order.id || order.amount !== amount || order.currency !== 'INR') {
    throw new ApiError(502, 'Razorpay returned an unexpected test order.')
  }
  return { keyId: credentials.keyId, orderId: order.id, amount, currency: 'INR' }
}

export const verifyRazorpayPayment = async (body, env) => {
  const { orderId, paymentId, signature } = body
  if (
    typeof orderId !== 'string' ||
    !/^order_[A-Za-z0-9]+$/.test(orderId) ||
    typeof paymentId !== 'string' ||
    !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
    (signature !== undefined &&
      (typeof signature !== 'string' || !/^[a-f\d]{64}$/i.test(signature)))
  ) {
    throw new ApiError(400, 'Razorpay payment details are invalid.')
  }

  const credentials = getCredentials(env)
  if (signature) {
    const expectedSignature = createHmac('sha256', credentials.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest()
    const receivedSignature = Buffer.from(signature, 'hex')
    if (!timingSafeEqual(expectedSignature, receivedSignature)) {
      throw new ApiError(400, 'Razorpay payment signature could not be verified.')
    }
  }

  const expectedAmount = totalForOrder(body.items, body.fulfillmentType)
  const [order, payment] = await Promise.all([
    razorpayRequest(`/orders/${encodeURIComponent(orderId)}`, credentials),
    razorpayRequest(`/payments/${encodeURIComponent(paymentId)}`, credentials),
  ])
  if (
    order.id !== orderId ||
    order.amount !== expectedAmount ||
    order.currency !== 'INR' ||
    payment.id !== paymentId ||
    payment.order_id !== orderId ||
    payment.status !== 'captured' ||
    payment.amount !== expectedAmount ||
    payment.currency !== 'INR'
  ) {
    throw new ApiError(402, 'Razorpay has not confirmed a captured payment for this bill.')
  }

  return { paid: true, paymentId, amount: expectedAmount }
}

export const razorpayApi = (env) => ({
  name: 'razorpay-test-api',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const path = new URL(request.url ?? '/', 'http://localhost').pathname
      if (!path.startsWith('/api/razorpay/')) return next()

      const handler = path === '/api/razorpay/order'
        ? createRazorpayOrder
        : path === '/api/razorpay/verify'
          ? verifyRazorpayPayment
          : null
      if (!handler) return json(response, 404, { error: 'Razorpay API route not found.' })
      if (request.method !== 'POST') {
        response.setHeader('Allow', 'POST')
        return json(response, 405, { error: 'Use POST for this Razorpay API route.' })
      }

      void readJson(request)
        .then((body) => handler(body, env))
        .then((body) => json(response, 200, body))
        .catch((error) => {
          if (error instanceof ApiError) {
            json(response, error.status, { error: error.message })
            return
          }
          console.error('Razorpay test API request failed:', error)
          json(response, 502, { error: 'Razorpay test payment could not be completed.' })
        })
    })
  },
})
