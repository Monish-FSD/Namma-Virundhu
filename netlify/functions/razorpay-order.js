import { createNetlifyJsonHandler } from '../../server/netlifyJsonHandler.js'
import { createRazorpayOrder } from '../../server/razorpayApi.js'

export const handler = createNetlifyJsonHandler(createRazorpayOrder)
