import { createNetlifyJsonHandler } from '../../server/netlifyJsonHandler.js'
import { verifyRazorpayPayment } from '../../server/razorpayApi.js'

export const handler = createNetlifyJsonHandler(verifyRazorpayPayment)
