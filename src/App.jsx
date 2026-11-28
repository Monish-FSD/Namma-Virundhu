import { Fragment, useEffect, useRef, useState } from 'react'
import { siGooglepay, siPaytm, siPhonepe, siRazorpay } from 'simple-icons'
import './App.css'
import { categories, menuItems, menuSections } from './menuData'

const lunchSection = menuSections.find((section) => section.id === 'south-indian-lunch')
const heroImage = {
  category: lunchSection.name,
  image: lunchSection.image,
  alt: lunchSection.imageAlt,
}

const imageUrl = (image, width = 720) =>
  image.startsWith('/') || image.startsWith('http')
    ? image
    : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=85`

const formatPrice = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

function Icon({ name, size = 20 }) {
  const shared = {
    'aria-hidden': true,
    fill: 'none',
    height: size,
    stroke: 'currentColor',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    strokeWidth: 1.8,
    viewBox: '0 0 24 24',
    width: size,
  }

  const paths = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <><path d="M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    phone: <><path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-5-2-2 3a14 14 0 0 1-7-7l3-2-3-5Z" /></>,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
    facebook: <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9a1 1 0 0 1 1-1Z" />,
    check: <><path d="m5 12 4 4L19 6" /></>,
    leaf: <><path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16Z" /><path d="M5 20c2-4 5-7 10-10" /></>,
    card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></>,
  }

  return <svg {...shared}>{paths[name]}</svg>
}

function PaymentMethodLogo({ method }) {
  return (
    <span className={`payment-method-mark payment-method-mark--${method.id}`} aria-hidden="true">
      {method.logo ? (
        <svg className="payment-method-logo" viewBox="0 0 24 24" focusable="false">
          <path d={method.logo.path} />
        </svg>
      ) : (
        <Icon name="card" size={20} />
      )}
    </span>
  )
}

function FoodImage({ item, hero = false }) {
  const [failed, setFailed] = useState(false)
  const category = item.category ?? item.name
  const alt = item.alt ?? item.imageAlt

  if (failed) {
    return (
      <div className={`food-image-fallback${hero ? ' food-image-fallback--hero' : ''}`} role="img" aria-label={alt}>
        <Icon name="leaf" size={hero ? 42 : 30} />
        <span>{category}</span>
      </div>
    )
  }

  return (
    <img
      className={hero ? 'hero-photo' : 'dish-photo'}
      src={imageUrl(item.image, hero ? 1200 : 720)}
      alt={alt}
      loading={hero ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
    />
  )
}

const dineInBillStorageKey = 'namma-virundhu:active-dine-in-bill'
const demoUserStorageKey = 'namma-virundhu:demo-user'
const menuItemsById = new Map(menuItems.map((item) => [item.id, item]))
const paymentMethods = [
  { id: 'gpay', label: 'GPay', detail: 'UPI app', logo: siGooglepay },
  { id: 'paytm', label: 'Paytm', detail: 'UPI app', logo: siPaytm },
  { id: 'phonepe', label: 'PhonePe', detail: 'UPI app', logo: siPhonepe },
  { id: 'card', label: 'Pay with card', detail: 'Credit or debit card', logo: null },
  { id: 'test-mode', label: 'Test mode', detail: 'Razorpay checkout', logo: siRazorpay },
]

function PaymentMethodPicker({ paymentMethod, onSelect }) {
  const selectedMethod = paymentMethods.find((method) => method.id === paymentMethod) ?? paymentMethods[0]

  return (
    <fieldset className="payment-method-picker">
      <legend>Choose payment method</legend>
      <details className="payment-method-dropdown">
        <summary className="payment-method-trigger">
          <PaymentMethodLogo method={selectedMethod} />
          <span className="payment-method-selected">
            <strong>{selectedMethod.label}</strong>
            <small>{selectedMethod.detail}</small>
          </span>
          <span className="payment-method-caret" aria-hidden="true">⌄</span>
        </summary>
        <div className="payment-method-menu" aria-label="Payment methods">
          {paymentMethods.map((method) => (
            <button
              className={`payment-method-option${paymentMethod === method.id ? ' payment-method-option--active' : ''}`}
              type="button"
              aria-pressed={paymentMethod === method.id}
              key={method.id}
              onClick={(event) => {
                onSelect(method.id)
                event.currentTarget.closest('details').open = false
              }}
            >
              <PaymentMethodLogo method={method} />
              <span className="payment-method-option-copy">
                <strong>{method.label}</strong>
                <small>{method.detail}</small>
              </span>
              {paymentMethod === method.id && <span className="payment-method-check" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      </details>
      <p>
        UPI PIN is entered only in your UPI app. Use Test mode for Razorpay Checkout; UPI app links need a supported mobile device.
      </p>
    </fieldset>
  )
}

const mergeItems = (currentItems, addedItems) => {
  const merged = new Map(currentItems.map((item) => [item.id, { ...item }]))
  addedItems.forEach((item) => {
    const menuItem = menuItemsById.get(item.id)
    if (!menuItem) return
    const current = merged.get(item.id)
    merged.set(item.id, { ...menuItem, quantity: (current?.quantity ?? 0) + item.quantity })
  })
  return [...merged.values()]
}

const readActiveDineInBill = () => {
  try {
    const value = window.localStorage.getItem(dineInBillStorageKey)
    if (!value) return null
    const bill = JSON.parse(value)
    if (!bill || typeof bill.reference !== 'string' || !Array.isArray(bill.items)) {
      throw new Error('Saved dine-in bill has an invalid shape.')
    }
    const items = mergeItems([], bill.items)
    if (!items.length || items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)) {
      throw new Error('Saved dine-in bill contains invalid menu items.')
    }
    return {
      reference: bill.reference,
      name: typeof bill.name === 'string' ? bill.name : '',
      phone: typeof bill.phone === 'string' ? bill.phone : '',
      tableNumber: typeof bill.tableNumber === 'string' ? bill.tableNumber : '',
      items,
      orderCount: Number.isInteger(bill.orderCount) ? bill.orderCount : 1,
    }
  } catch (error) {
    console.error('Could not restore the active dine-in bill:', error)
    return null
  }
}

const readDemoUser = () => {
  try {
    const value = window.sessionStorage.getItem(demoUserStorageKey)
    if (!value) return null
    const user = JSON.parse(value)
    return typeof user?.name === 'string' && typeof user?.contact === 'string' ? user : null
  } catch (error) {
    console.error('Could not restore the demo sign-in:', error)
    return null
  }
}

const loadRazorpayLibrary = (name, source) => {
  const cacheKey = '__nammaVirundhuRazorpayLibraries'
  const libraries = window[cacheKey] || (window[cacheKey] = {})
  if (libraries[name]) return Promise.resolve(libraries[name])

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = source
    script.onload = () => {
      if (typeof window.Razorpay !== 'function') {
        reject(new Error('Razorpay payment tools could not be initialized.'))
        return
      }
      libraries[name] = window.Razorpay
      resolve(libraries[name])
    }
    script.onerror = () => {
      script.remove()
      reject(new Error('Razorpay could not be loaded. Check your connection and try again.'))
    }
    document.body.appendChild(script)
  })
}

const loadRazorpayCheckout = () =>
  loadRazorpayLibrary('checkout', 'https://checkout.razorpay.com/v1/checkout.js')

const loadRazorpayUpiIntent = () =>
  loadRazorpayLibrary('upiIntent', 'https://checkout.razorpay.com/v1/razorpay.js')

const parseApiResponse = async (response) => {
  try {
    const body = await response.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error()
    return body
  } catch {
    throw new Error(`Payment service returned an invalid response (HTTP ${response.status}).`)
  }
}

function App() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutStep, setCheckoutStep] = useState('cart')
  const [activeDineInOrder, setActiveDineInOrder] = useState(readActiveDineInBill)
  const [demoUser, setDemoUser] = useState(readDemoUser)
  const [fulfillmentType, setFulfillmentType] = useState('dine-in')
  const [checkoutDetails, setCheckoutDetails] = useState({ name: '', phone: '', address: '', tableNumber: '' })
  const [placedOrder, setPlacedOrder] = useState(null)
  const [orderStatusOpen, setOrderStatusOpen] = useState(false)
  const [billOpen, setBillOpen] = useState(false)
  const [orderNumber, setOrderNumber] = useState(0)
  const [authMode, setAuthMode] = useState(null)
  const [authForCheckout, setAuthForCheckout] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authIdentifier, setAuthIdentifier] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authName, setAuthName] = useState('')
  const [paymentBusy, setPaymentBusy] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [paymentSuccess, setPaymentSuccess] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('gpay')
  const [billStorageWarning, setBillStorageWarning] = useState('')
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const searchInputRef = useRef(null)
  const searchToggleRef = useRef(null)

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  useEffect(() => {
    let warningTimer
    try {
      if (activeDineInOrder) {
        window.localStorage.setItem(dineInBillStorageKey, JSON.stringify(activeDineInOrder))
      } else {
        window.localStorage.removeItem(dineInBillStorageKey)
      }
      warningTimer = window.setTimeout(() => setBillStorageWarning(''), 0)
    } catch (error) {
      console.error('Could not save the active dine-in bill:', error)
      warningTimer = window.setTimeout(
        () => setBillStorageWarning('This browser could not save your unpaid bill. Keep this tab open until payment is complete.'),
        0,
      )
    }
    return () => window.clearTimeout(warningTimer)
  }, [activeDineInOrder])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const showToast = (message) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }

  const addToCart = (item) => {
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem.id === item.id)
      if (existing) {
        return current.map((cartItem) =>
          cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
        )
      }
      return [...current, { ...item, quantity: 1 }]
    })
    showToast(`${item.name} added to your cart`)
  }

  const updateQuantity = (id, difference) => {
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + difference } : item))
        .filter((item) => item.quantity > 0),
    )
  }

  const removeFromCart = (id) => {
    setCart((current) => current.filter((item) => item.id !== id))
  }

  const openAuth = (mode = 'login', forCheckout = false) => {
    setAuthMode(mode)
    setAuthForCheckout(forCheckout)
    setAuthError('')
  }

  const signOutDemoUser = () => {
    setDemoUser(null)
    try {
      window.sessionStorage.removeItem(demoUserStorageKey)
    } catch (error) {
      console.error('Could not clear the demo sign-in:', error)
      showToast('Could not clear this browser session. Close the tab to sign out.')
    }
  }

  const handleAuthSubmit = (event) => {
    event.preventDefault()
    const contact = authIdentifier.trim()
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
    const isIndianMobile = /^[6-9]\d{9}$/.test(contact)
    if (!isEmail && !isIndianMobile) {
      setAuthError('Enter a valid email address or 10-digit Indian mobile number.')
      return
    }
    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.')
      return
    }

    const name = authMode === 'register' ? authName.trim() : (demoUser?.name ?? '')
    if (authMode === 'register' && name.length < 2) {
      setAuthError('Enter your name to create a demo account.')
      return
    }
    const user = { name, contact }
    setDemoUser(user)
    try {
      window.sessionStorage.setItem(demoUserStorageKey, JSON.stringify(user))
    } catch (error) {
      console.error('Could not save the demo sign-in:', error)
      showToast('Signed in for this page only; browser session storage is unavailable.')
    }
    setAuthPassword('')
    setCheckoutDetails((current) => ({
      ...current,
      name,
      phone: isIndianMobile ? contact : current.phone,
    }))
    setAuthMode(null)
    setAuthError('')
    if (authForCheckout) {
      setFulfillmentType('delivery')
      setCartOpen(true)
      setCheckoutStep('details')
    } else {
      showToast('Demo sign-in complete')
    }
  }

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0)
  const billItemCount = activeDineInOrder?.items.reduce((count, item) => count + item.quantity, 0) ?? 0
  const itemCount = cartItemCount + billItemCount
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const deliveryFee = fulfillmentType === 'delivery' && subtotal > 0 && subtotal < 499 ? 30 : 0
  const total = subtotal + deliveryFee
  const dineInBillSubtotal = activeDineInOrder?.items.reduce((amount, item) => amount + item.price * item.quantity, 0) ?? 0
  const selectedPaymentMethod = paymentMethods.find((method) => method.id === paymentMethod) ?? paymentMethods[0]
  const paymentActionLabel =
    paymentMethod === 'test-mode' ? 'Open Razorpay test mode' : `Pay with ${selectedPaymentMethod.label}`
  const visibleItems = menuItems.filter((item) => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory
    const query = search.trim().toLowerCase()
    const matchesSearch =
      !query ||
      `${item.name} ${item.category} ${item.group ?? ''} ${item.note ?? ''}`.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })
  const visibleSections = menuSections
    .map((section) => ({
      ...section,
      items: visibleItems.filter((item) => item.category === section.name),
    }))
    .filter((section) => section.items.length > 0)

  const openCart = () => {
    setCheckoutStep(activeDineInOrder ? 'bill' : 'cart')
    setCartOpen(true)
  }

  const continueToCheckout = () => {
    if (fulfillmentType === 'delivery' && !demoUser) {
      openAuth('login', true)
      return
    }
    setCheckoutStep('details')
  }

  const addCartItemsToDineInBill = () => {
    if (!activeDineInOrder || !cart.length) return
    setActiveDineInOrder((current) => {
      if (!current) return current
      return {
        ...current,
        items: mergeItems(current.items, cart),
        orderCount: current.orderCount + 1,
      }
    })
    setCart([])
    setCheckoutStep('bill')
    setPaymentError('')
    showToast('New items added to your open dine-in bill')
  }

  const submitSearch = (event) => {
    event.preventDefault()
    setSearchOpen(false)
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })
  }

  const submitOrder = async (event) => {
    event.preventDefault()
    if (!cart.length) return
    if (fulfillmentType === 'delivery' && !demoUser) {
      openAuth('login', true)
      return
    }

    if (fulfillmentType === 'dine-in') {
      if (activeDineInOrder) {
        addCartItemsToDineInBill()
      } else {
        const nextOrderNumber = orderNumber + 1
        setOrderNumber(nextOrderNumber)
        setActiveDineInOrder({
          reference: `NV-${String(nextOrderNumber).padStart(6, '0')}`,
          name: checkoutDetails.name.trim(),
          phone: checkoutDetails.phone.trim(),
          tableNumber: checkoutDetails.tableNumber.trim(),
          items: mergeItems([], cart),
          orderCount: 1,
        })
        setCart([])
        setCheckoutStep('bill')
        showToast('Dine-in order added to your open bill')
      }
      setPaymentError('')
      return
    }

    await payDeliveryOrder()
  }

  const startRazorpayPayment = async ({ items, fulfillmentType: orderType, description, name, phone, onPaid }) => {
    if (paymentBusy) return
    setPaymentBusy(true)
    setPaymentError('')
    try {
      const orderResponse = await fetch('/api/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, fulfillmentType: orderType }),
      })
      const order = await parseApiResponse(orderResponse)
      if (!orderResponse.ok) throw new Error(order.error || 'Could not create a Razorpay test order.')

      const finishPayment = async (payment) => {
        try {
          const verifyResponse = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: payment.razorpay_order_id,
              paymentId: payment.razorpay_payment_id,
              signature: payment.razorpay_signature,
              items,
              fulfillmentType: orderType,
            }),
          })
          const verification = await parseApiResponse(verifyResponse)
          if (!verifyResponse.ok || !verification.paid || verification.amount !== order.amount) {
            throw new Error(verification.error || 'Razorpay could not verify this payment.')
          }
          onPaid(verification)
        } catch (error) {
          console.error('Razorpay payment verification failed:', error)
          setPaymentError(error.message)
        } finally {
          setPaymentBusy(false)
        }
      }

      if (['gpay', 'paytm', 'phonepe'].includes(paymentMethod)) {
        const RazorpayUpiIntent = await loadRazorpayUpiIntent()
        const intent = new RazorpayUpiIntent({ key: order.keyId })
        if (typeof intent.getSupportedUpiIntentApps !== 'function' || typeof intent.createPayment !== 'function') {
          throw new Error('Razorpay UPI app payments are not available in this browser.')
        }
        const supportedApps = await intent.getSupportedUpiIntentApps()
        const isSupported = Array.isArray(supportedApps) && supportedApps.some((app) => {
          const appId = typeof app === 'string' ? app : app?.app ?? app?.id ?? app?.name
          return typeof appId === 'string' && appId.toLowerCase() === paymentMethod
        })
        if (!isSupported) {
          throw new Error('That UPI app is not available on this device. Use an Android phone with the app installed, or choose Test mode for Razorpay Checkout.')
        }

        await new Promise((resolve) => {
          intent.on('payment.success', async (payment) => {
            await finishPayment(payment)
            resolve()
          })
          intent.on('payment.error', (event) => {
            setPaymentError(
              event.error?.description ||
              event.description ||
              'The selected UPI app could not complete payment. Try another method.',
            )
            setPaymentBusy(false)
            resolve()
          })
          intent.createPayment(
            {
              amount: order.amount,
              method: 'upi',
              order_id: order.orderId,
              contact: phone,
              ...(demoUser?.contact.includes('@') ? { email: demoUser.contact } : {}),
            },
            { app: paymentMethod },
          )
        })
        return
      }

      const RazorpayCheckout = await loadRazorpayCheckout()
      const checkout = new RazorpayCheckout({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: 'Namma Virundhu',
        description,
        ...(paymentMethod === 'card' ? { method: { card: true } } : {}),
        prefill: {
          name,
          contact: phone,
        },
        theme: { color: '#7d3029' },
        handler: finishPayment,
        modal: {
          ondismiss: () => setPaymentBusy(false),
        },
      })
      checkout.on('payment.failed', (event) => {
        setPaymentError(
          event.error?.description ||
          (orderType === 'delivery'
            ? 'Payment was not completed, so your delivery order was not placed.'
            : 'Razorpay did not complete payment. Your dine-in bill is still open.'),
        )
        setPaymentBusy(false)
      })
      checkout.open()
    } catch (error) {
      console.error('Could not start Razorpay checkout:', error)
      setPaymentError(error.message)
      setPaymentBusy(false)
    }
  }

  const payDineInBill = async () => {
    if (!activeDineInOrder || paymentBusy) return
    const billToPay = cart.length
      ? {
          ...activeDineInOrder,
          items: mergeItems(activeDineInOrder.items, cart),
          orderCount: activeDineInOrder.orderCount + 1,
        }
      : activeDineInOrder
    if (cart.length) {
      setActiveDineInOrder(billToPay)
      setCart([])
    }

    await startRazorpayPayment({
      items: billToPay.items.map(({ id, quantity }) => ({ id, quantity })),
      fulfillmentType: 'dine-in',
      description: `Dine-in bill · ${billToPay.reference}`,
      name: billToPay.name,
      phone: billToPay.phone,
      onPaid: (verification) => {
        setActiveDineInOrder(null)
        setCart([])
        setCheckoutStep('cart')
        setFulfillmentType('dine-in')
        setCheckoutDetails({ name: '', phone: '', address: '', tableNumber: '' })
        setCartOpen(false)
        setPaymentSuccess({
          name: billToPay.name,
          reference: billToPay.reference,
          amount: verification.amount / 100,
          paymentId: verification.paymentId,
        })
      },
    })
  }

  const payDeliveryOrder = async () => {
    if (!cart.length || paymentBusy) return
    const nextOrderNumber = orderNumber + 1
    const reference = `MM-${String(nextOrderNumber).padStart(6, '0')}`
    const items = cart.map(({ id, quantity }) => ({ id, quantity }))

    await startRazorpayPayment({
      items,
      fulfillmentType: 'delivery',
      description: `Home delivery · ${reference}`,
      name: checkoutDetails.name.trim(),
      phone: checkoutDetails.phone.trim(),
      onPaid: (verification) => {
        setOrderNumber(nextOrderNumber)
        setPlacedOrder({
          reference,
          name: checkoutDetails.name.trim(),
          phone: checkoutDetails.phone.trim(),
          fulfillmentType: 'delivery',
          address: checkoutDetails.address.trim(),
          items: [...cart],
          subtotal,
          deliveryFee,
          total: verification.amount / 100,
          paymentId: verification.paymentId,
        })
        setOrderStatusOpen(false)
        setBillOpen(false)
        setCart([])
        setCheckoutStep('confirmation')
        showToast('Delivery payment verified and order confirmed')
      },
    })
  }

  const checkoutStage = checkoutStep === 'cart' ? 1 : checkoutStep === 'details' ? 2 : 3
  const orderStatusSteps = placedOrder?.fulfillmentType === 'dine-in'
    ? ['Order received', 'Preparing your order', 'Ready to serve']
    : ['Order confirmed', 'Preparing your order', 'Out for delivery', 'Delivered']

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Namma Virundhu home">
          <img className="brand-logo" src="/images/namma-virundhu-logo.png" alt="" />
          <span className="brand-copy">
            <strong>Namma <em>Virundhu</em></strong>
            <small>A taste of home</small>
          </span>
        </a>

        <div className="header-actions">
          {demoUser ? (
            <button className="header-account-button" type="button" onClick={signOutDemoUser} title="Sign out of demo account">
              <span className="header-account-label">{demoUser.name ? demoUser.name.split(' ')[0] : 'Signed in'}</span>
              <span className="header-signout-label">Sign out</span>
            </button>
          ) : (
            <button className="header-account-button" type="button" onClick={() => openAuth('login')}>
              Delivery sign in
            </button>
          )}
          <button
            ref={searchToggleRef}
            className="search-toggle"
            type="button"
            aria-label={searchOpen ? 'Close dish search' : 'Open dish search'}
            aria-expanded={searchOpen}
            aria-controls="header-search-panel"
            onClick={() => setSearchOpen((open) => !open)}
          >
            <Icon name={searchOpen ? 'close' : 'search'} size={19} />
          </button>
          <button className="cart-button" type="button" onClick={openCart} aria-label={`Open cart, ${itemCount} items`}>
            <Icon name="bag" size={19} />
            <span className="cart-button-label">{activeDineInOrder ? 'Your bill' : 'Your cart'}</span>
            <span className="cart-count" aria-live="polite">{itemCount}</span>
          </button>
        </div>
        {searchOpen && (
          <form
            className="header-search-panel search-box"
            id="header-search-panel"
            role="search"
            onSubmit={submitSearch}
          >
            <Icon name="search" size={18} />
            <label className="sr-only" htmlFor="header-search-input">Search dishes</label>
            <input
              ref={searchInputRef}
              id="header-search-input"
              type="search"
              placeholder="Search idli, dosa, biryani..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setSearchOpen(false)
                  searchToggleRef.current?.focus()
                }
              }}
            />
          </form>
        )}
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <h1>A little taste<br />of <em>home.</em></h1>
            <p className="hero-description">
              From the first pour of filter kaapi to that last bite of biryani—come hungry, leave happy.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#menu">
                Order now <Icon name="arrow" size={18} />
              </a>
              <div className="hero-rating" aria-label="Rated 4.9 out of 5">
                <span className="rating-stars" aria-hidden="true">★★★★★</span>
                <span><strong>4.9</strong> from 2,000+ happy meals</span>
              </div>
            </div>
            <div className="hero-note">
              <span className="note-icon"><Icon name="leaf" size={18} /></span>
              <span>Fresh ingredients <b>·</b> Recipes with roots <b>·</b> Always made today</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame">
              <FoodImage item={heroImage} hero />
              <div className="hero-image-shade" />
              <div className="hero-image-caption">
                <span>NAMMA VIRUNDHU</span>
                <strong>Good food.<br />Good mood.</strong>
              </div>
            </div>
            <div className="hero-sticker">
              <span>100%</span>
              <small>made with<br />heart</small>
              <span className="sticker-heart">♥</span>
            </div>
          </div>
        </section>

        <section className="trust-strip" aria-label="What makes Namma Virundhu special">
          <div><span className="trust-emoji" aria-hidden="true">🌿</span><span><strong>Fresh, always</strong><small>Never pre-packed</small></span></div>
          <div><span className="trust-emoji" aria-hidden="true">🫶</span><span><strong>Family recipes</strong><small>Passed down with love</small></span></div>
          <div><span className="trust-emoji" aria-hidden="true">⚡</span><span><strong>At your door</strong><small>Hot & happy, fast</small></span></div>
          <div><span className="trust-emoji" aria-hidden="true">🥬</span><span><strong>Local goodness</strong><small>Sourced close to home</small></span></div>
        </section>

        <section className="menu-section section-wrap" id="menu">
          <div className="section-heading menu-heading">
            <div>
              <p className="eyebrow">MADE FRESH, JUST FOR YOU</p>
              <h2>Our <em>menu.</em></h2>
              <p className="section-subtitle">Exact dishes and prices from your cards. Photos show category examples.</p>
            </div>
            <div className="menu-search search-box menu-search-desktop">
              <Icon name="search" size={18} />
              <label className="sr-only" htmlFor="menu-search">Search dishes</label>
              <input
                id="menu-search"
                type="search"
                placeholder="Find your favourite..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="category-list" role="group" aria-label="Filter dishes by category">
            {categories.map((category) => (
              <button
                className={`category-chip${activeCategory === category ? ' category-chip--active' : ''}`}
                type="button"
                key={category}
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
              >
                {category === 'All' && <span aria-hidden="true">✦</span>}
                {category}
              </button>
            ))}
          </div>

          <div className="menu-results">
            <p className="results-label">
              {search ? `Results for “${search}”` : activeCategory === 'All' ? 'All menu sections' : activeCategory}
              <span>{visibleItems.length} dishes</span>
            </p>
            {visibleItems.length ? (
              <div className="menu-catalogue">
                {visibleSections.map((section) => (
                  <article className="menu-category-card" key={section.id}>
                    <div className={`menu-category-heading${section.image ? '' : ' menu-category-heading--text-only'}`}>
                      {section.image && (
                        <div className="menu-category-image">
                          <FoodImage item={section} />
                        </div>
                      )}
                      <div className="menu-category-title">
                        <p className="eyebrow">MENU CATEGORY</p>
                        <h3>{section.name}</h3>
                        <span>{section.items.length} dishes</span>
                      </div>
                    </div>
                    {section.note && <p className="menu-section-note">{section.note}</p>}
                    <div className="menu-item-list">
                      {section.items.map((item, index) => (
                        <Fragment key={item.id}>
                          {item.group && section.items[index - 1]?.group !== item.group && (
                            <h4 className="menu-subcategory-title">{item.group}</h4>
                          )}
                          <div className="menu-list-entry">
                            <div className="menu-item-row">
                              <div className="menu-item-copy">
                                <h4>{item.name}</h4>
                                {item.note && <p>{item.note}</p>}
                              </div>
                              <strong className="menu-item-price">{formatPrice(item.price)}</strong>
                              <button
                                className="menu-add-button"
                                type="button"
                                aria-label={`Add ${item.name} for ${formatPrice(item.price)} to cart`}
                                onClick={() => addToCart(item)}
                              >
                                <Icon name="plus" size={16} />
                              </button>
                            </div>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="no-results">
                <span aria-hidden="true">🥣</span>
                <h3>No dishes found just yet</h3>
                <p>Try another search or choose a different category.</p>
                <button type="button" className="text-button" onClick={() => { setSearch(''); setActiveCategory('All') }}>
                  Show the full menu <Icon name="arrow" size={16} />
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="offer-section section-wrap" aria-labelledby="offer-title">
          <div className="offer-card">
            <div className="offer-copy">
              <p className="eyebrow">FROM YOUR MENU</p>
              <h2 id="offer-title">A good lunch.<br /><em>Your choice.</em></h2>
              <p>Browse the South Indian Lunch dishes and prices exactly as listed on your menu card.</p>
              <button
                className="button button-light"
                type="button"
                onClick={() => {
                  setActiveCategory('South Indian Lunch')
                  setSearch('')
                  document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                Browse South Indian Lunch <Icon name="arrow" size={18} />
              </button>
            </div>
            <div className="offer-image">
              <FoodImage item={heroImage} />
              <span className="offer-seal">MADE<br />FRESH<br /><b>♥</b></span>
            </div>
            <span className="offer-spark offer-spark-one" aria-hidden="true">✳</span>
            <span className="offer-spark offer-spark-two" aria-hidden="true">✦</span>
          </div>
        </section>

        <section className="story-section section-wrap" id="story">
          <div className="story-photo-wrap">
            <FoodImage
              item={{
                category: 'Our kitchen',
                image: 'photo-1547592180-85f173990554',
                alt: 'A table set with colourful, freshly prepared Indian dishes',
              }}
            />
            <div className="story-photo-note"><span>EST. WITH LOVE</span><strong>Since<br />2012</strong></div>
          </div>
          <div className="story-copy">
            <p className="eyebrow">OUR LITTLE STORY</p>
            <h2>Rooted here.<br /><em>Made for everyone.</em></h2>
            <p>
              Namma Virundhu began with one simple idea: the food we grew up loving deserves a place at every table.
              We cook in small batches, use ingredients from our neighbourhood, and bring a little Chennai warmth
              to every meal.
            </p>
            <a className="text-button" href="#visit">Come say vanakkam <Icon name="arrow" size={17} /></a>
            <div className="story-signoff"><span className="signoff-rule" /><span>With love, <strong>the Namma Virundhu family</strong></span></div>
          </div>
        </section>

        <section className="visit-section" id="visit">
          <div className="visit-inner section-wrap">
            <div className="visit-intro">
              <p className="eyebrow">WE’D LOVE TO SEE YOU</p>
              <h2>Find your<br /><em>way to us.</em></h2>
              <p>Drop in for a meal, pick up a kaapi, or let us bring the good stuff to you.</p>
              <a className="button button-primary" href="https://maps.google.com/?q=T.+Nagar,+Chennai,+Tamil+Nadu" target="_blank" rel="noreferrer">
                Get directions <Icon name="arrow" size={18} />
              </a>
            </div>
            <div className="visit-details">
              <article className="visit-detail">
                <span className="detail-icon"><Icon name="pin" size={20} /></span>
                <div><h3>Come find us</h3><p>18, G.N. Chetty Road<br />T. Nagar, Chennai, Tamil Nadu 600017</p></div>
              </article>
              <article className="visit-detail">
                <span className="detail-icon"><Icon name="clock" size={20} /></span>
                <div><h3>We’re open</h3><p>Every day, 7:00 AM – 10:30 PM<br /><span className="open-status"><i /> Open today</span></p></div>
              </article>
              <article className="visit-detail">
                <span className="detail-icon"><Icon name="phone" size={20} /></span>
                <div><h3>Let’s talk food</h3><p><a href="tel:+914428567890">+91 44 2856 7890</a><br /><a href="mailto:nammavirundhu@gmail.com">nammavirundhu@gmail.com</a></p></div>
              </article>
            </div>
            <div className="visit-decoration" aria-hidden="true"><span>சென்னை</span><i>✳</i></div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand">
            <a className="brand brand--footer" href="#home" aria-label="Namma Virundhu home">
              <img className="brand-logo" src="/images/namma-virundhu-logo.png" alt="" />
              <span className="brand-copy">
                <strong>Namma <em>Virundhu</em></strong>
                <small>A taste of home</small>
              </span>
            </a>
            <p>Good food has a way of bringing us home. Thanks for making us part of your table.</p>
          </div>
          <div className="footer-links">
            <h3>Hungry?</h3>
            <a href="#menu">Explore the menu</a>
            <a href="#menu" onClick={() => setActiveCategory('South Indian Lunch')}>South Indian lunch</a>
            <a href="#menu" onClick={() => setActiveCategory('Soft Drinks')}>Something to sip</a>
          </div>
          <div className="footer-links">
            <h3>Say vanakkam</h3>
            <a href="#story">About us</a>
            <a href="#visit">Visit the restaurant</a>
            <a href="tel:+914428567890">Call us</a>
          </div>
          <div className="footer-social">
            <h3>Follow the flavour</h3>
            <p>Little moments from our kitchen, served daily.</p>
            <div className="social-links">
              <a href="https://www.instagram.com/" aria-label="Instagram" target="_blank" rel="noreferrer"><Icon name="instagram" size={19} /></a>
              <a href="https://www.facebook.com/" aria-label="Facebook" target="_blank" rel="noreferrer"><Icon name="facebook" size={19} /></a>
            </div>
          </div>
        </div>
        <div className="footer-bottom section-wrap">
          <span>© {new Date().getFullYear()} Namma Virundhu. Made with <b>♥</b> in Chennai.</span>
          <span>Fresh food. Full hearts. Every day.</span>
        </div>
      </footer>

      {cartOpen && (
        <div className="cart-layer">
          <button className="cart-backdrop" type="button" aria-label="Close cart" onClick={() => setCartOpen(false)} />
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="cart-header">
              <div>
                <p className="eyebrow">
                  {checkoutStep === 'confirmation'
                    ? 'ORDER COMPLETE'
                    : checkoutStep === 'bill'
                      ? 'OPEN DINE-IN BILL'
                      : `CHECKOUT · STEP ${checkoutStage} OF 3`}
                </p>
                <h2 id="cart-title">
                  {checkoutStep === 'cart' && <>Your cart <span>({itemCount})</span></>}
                  {checkoutStep === 'details' && 'Delivery details'}
                  {checkoutStep === 'bill' && <>Ordered items <span>({billItemCount + cartItemCount})</span></>}
                  {checkoutStep === 'confirmation' && 'Order placed'}
                </h2>
              </div>
              <button className="icon-button" type="button" aria-label="Close cart" onClick={() => setCartOpen(false)}><Icon name="close" size={21} /></button>
            </div>
            {checkoutStep !== 'bill' && (
              <ol className="checkout-progress" aria-label={`Checkout progress, step ${checkoutStage} of 3`}>
                <li className={checkoutStage >= 1 ? 'checkout-progress-active' : ''} aria-current={checkoutStage === 1 ? 'step' : undefined}>
                  <span>1</span>Cart
                </li>
                <li className={checkoutStage >= 2 ? 'checkout-progress-active' : ''} aria-current={checkoutStage === 2 ? 'step' : undefined}>
                  <span>2</span>Details
                </li>
                <li className={checkoutStage >= 3 ? 'checkout-progress-active' : ''} aria-current={checkoutStage === 3 ? 'step' : undefined}>
                  <span>3</span>Placed
                </li>
              </ol>
            )}
            {checkoutStep === 'cart' && (cart.length ? (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <article className="cart-item" key={item.id}>
                      <div className="cart-item-image cart-item-symbol" aria-hidden="true"><Icon name="leaf" size={22} /></div>
                      <div className="cart-item-info">
                        <h3>{item.name}</h3>
                        <span>{formatPrice(item.price)} each</span>
                        <div className="quantity-control" aria-label={`Quantity for ${item.name}`}>
                          <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => updateQuantity(item.id, -1)}><Icon name="minus" size={14} /></button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button type="button" aria-label={`Add one ${item.name}`} onClick={() => updateQuantity(item.id, 1)}><Icon name="plus" size={14} /></button>
                        </div>
                      </div>
                      <div className="cart-item-end">
                        <strong>{formatPrice(item.price * item.quantity)}</strong>
                        <button className="remove-item" type="button" onClick={() => removeFromCart(item.id)}>Remove</button>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="cart-summary">
                  {fulfillmentType === 'delivery' && (
                    <p className="delivery-prompt">
                      {subtotal >= 499
                        ? 'Lovely! Your delivery is on us.'
                        : `Add ${formatPrice(499 - subtotal)} more for free delivery.`}
                    </p>
                  )}
                  <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
                  {fulfillmentType === 'delivery' && (
                    <div className="summary-row"><span>Delivery</span><strong>{deliveryFee ? formatPrice(deliveryFee) : 'Free'}</strong></div>
                  )}
                  <div className="summary-row summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
                  <fieldset className="checkout-fulfillment cart-fulfillment-choice">
                    <legend>How would you like your order?</legend>
                    <label className={`fulfillment-option${fulfillmentType === 'dine-in' ? ' fulfillment-option--active' : ''}`}>
                      <input
                        type="radio"
                        name="cartFulfillmentType"
                        value="dine-in"
                        checked={fulfillmentType === 'dine-in'}
                        onChange={() => setFulfillmentType('dine-in')}
                      />
                      <span><strong>Dine in</strong><small>Order at your table · no sign-in</small></span>
                    </label>
                    <label className={`fulfillment-option${fulfillmentType === 'delivery' ? ' fulfillment-option--active' : ''}`}>
                      <input
                        type="radio"
                        name="cartFulfillmentType"
                        value="delivery"
                        checked={fulfillmentType === 'delivery'}
                        onChange={() => {
                          setFulfillmentType('delivery')
                          if (!demoUser) openAuth('login', true)
                        }}
                      />
                      <span><strong>Home delivery</strong><small>Sign in to deliver to you</small></span>
                    </label>
                  </fieldset>
                  <button className="button button-primary checkout-button" type="button" onClick={continueToCheckout}>
                    Continue <Icon name="arrow" size={18} />
                  </button>
                  <p className="secure-note"><Icon name="check" size={14} /> Review your order details before confirming</p>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <span className="empty-cart-icon"><Icon name="bag" size={31} /></span>
                <h3>Your cart’s feeling lonely</h3>
                <p>There’s a table full of Tamil favourites waiting for you.</p>
                <button className="button button-primary" type="button" onClick={() => { setCartOpen(false); document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' }) }}>
                  Explore the menu <Icon name="arrow" size={18} />
                </button>
              </div>
            ))}
            {checkoutStep === 'bill' && activeDineInOrder && (
              <div className="active-bill-view">
                <div className="active-bill-meta">
                  <span>TABLE {activeDineInOrder.tableNumber}</span>
                  <strong>Unpaid · {activeDineInOrder.orderCount} {activeDineInOrder.orderCount === 1 ? 'order' : 'orders'}</strong>
                </div>
                <p className="active-bill-hint">Your items stay on this bill until you pay. Add more dishes whenever you're ready.</p>
                <div className="active-bill-items">
                  <h3>Ordered items</h3>
                  {activeDineInOrder.items.map((item) => (
                    <div className="checkout-review-row" key={item.id}>
                      <span>{item.name} <b>× {item.quantity}</b></span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>
                {cart.length > 0 && (
                  <section className="staged-items-panel" aria-label="Items ready to add to your bill">
                    <h3>New items to add</h3>
                    {cart.map((item) => (
                      <div className="checkout-review-row" key={item.id}>
                        <span>{item.name} <b>× {item.quantity}</b></span>
                        <strong>{formatPrice(item.price * item.quantity)}</strong>
                      </div>
                    ))}
                    <button className="button button-light" type="button" onClick={addCartItemsToDineInBill}>
                      Add items to this bill
                    </button>
                  </section>
                )}
                <div className="active-bill-summary">
                  <div className="summary-row"><span>Bill total</span><strong>{formatPrice(dineInBillSubtotal)}</strong></div>
                  <p>Order reference <strong>{activeDineInOrder.reference}</strong></p>
                </div>
                <PaymentMethodPicker paymentMethod={paymentMethod} onSelect={setPaymentMethod} />
                {billStorageWarning && <p className="checkout-error" role="alert">{billStorageWarning}</p>}
                {paymentError && <p className="checkout-error" role="alert">{paymentError}</p>}
                <div className="active-bill-actions">
                  <button
                    className="button button-light"
                    type="button"
                    onClick={() => {
                      setCartOpen(false)
                      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    Add more dishes
                  </button>
                  <button
                    className="button button-primary"
                    type="button"
                    disabled={paymentBusy}
                    onClick={payDineInBill}
                  >
                    {paymentBusy ? 'Opening payment…' : paymentActionLabel}
                    {!paymentBusy && <Icon name="arrow" size={18} />}
                  </button>
                </div>
                <p className="active-bill-payment-note">Paying adds any new items above and pays the full bill. UPI PIN is entered only inside the selected UPI app.</p>
              </div>
            )}
            {checkoutStep === 'details' && (
              <form className="checkout-form" onSubmit={submitOrder}>
                <div className="checkout-review">
                  <h3>Order summary</h3>
                  {cart.map((item) => (
                    <div className="checkout-review-row" key={item.id}>
                      <span>{item.name} <b>× {item.quantity}</b></span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                  <div className="checkout-review-row">
                    <span>{fulfillmentType === 'delivery' ? 'Delivery' : 'Dine in'}</span>
                    <strong>{fulfillmentType === 'delivery' ? (deliveryFee ? formatPrice(deliveryFee) : 'Free') : 'No charge'}</strong>
                  </div>
                  <div className="checkout-review-row checkout-review-total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
                </div>
                <fieldset className="checkout-fulfillment">
                  <legend>How would you like your order?</legend>
                  <label className={`fulfillment-option${fulfillmentType === 'delivery' ? ' fulfillment-option--active' : ''}`}>
                    <input
                      type="radio"
                      name="fulfillmentType"
                      value="delivery"
                      checked={fulfillmentType === 'delivery'}
                      onChange={() => {
                        setFulfillmentType('delivery')
                        if (!demoUser) openAuth('login', true)
                      }}
                    />
                    <span><strong>Delivery</strong><small>Bring it to my address</small></span>
                  </label>
                  <label className={`fulfillment-option${fulfillmentType === 'dine-in' ? ' fulfillment-option--active' : ''}`}>
                    <input
                      type="radio"
                      name="fulfillmentType"
                      value="dine-in"
                      checked={fulfillmentType === 'dine-in'}
                      onChange={() => setFulfillmentType('dine-in')}
                    />
                    <span><strong>Dine in</strong><small>At the restaurant</small></span>
                  </label>
                </fieldset>
                <label className="checkout-field">
                  <span>Full name</span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    minLength={2}
                    maxLength={80}
                    required
                    value={checkoutDetails.name}
                    onChange={(event) => setCheckoutDetails((current) => ({ ...current, name: event.target.value }))}
                  />
                </label>
                <label className="checkout-field">
                  <span>Mobile number</span>
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    title="Enter a 10-digit Indian mobile number starting with 6-9."
                    maxLength={10}
                    required
                    value={checkoutDetails.phone}
                    onChange={(event) => setCheckoutDetails((current) => ({ ...current, phone: event.target.value }))}
                  />
                </label>
                {fulfillmentType === 'delivery' ? (
                  <label className="checkout-field">
                    <span>Delivery address</span>
                    <textarea
                      name="address"
                      autoComplete="street-address"
                      minLength={10}
                      maxLength={250}
                      rows={3}
                      required
                      value={checkoutDetails.address}
                      onChange={(event) => setCheckoutDetails((current) => ({ ...current, address: event.target.value }))}
                    />
                  </label>
                ) : (
                  <label className="checkout-field">
                    <span>Table number</span>
                    <input
                      type="number"
                      name="tableNumber"
                      inputMode="numeric"
                      min="1"
                      max="999"
                      step="1"
                      placeholder="Enter your table number"
                      required
                      value={checkoutDetails.tableNumber}
                      onChange={(event) => setCheckoutDetails((current) => ({ ...current, tableNumber: event.target.value }))}
                    />
                  </label>
                )}
                <div className="checkout-payment">
                  <span>Payment</span>
                  <strong>{fulfillmentType === 'delivery' ? 'Razorpay secure checkout' : 'Razorpay after dining'}</strong>
                  <small>
                    {fulfillmentType === 'delivery'
                      ? 'Pay online to confirm your delivery order.'
                      : 'Your dine-in bill stays open until you choose to pay.'}
                  </small>
                </div>
                {fulfillmentType === 'delivery' && (
                  <PaymentMethodPicker paymentMethod={paymentMethod} onSelect={setPaymentMethod} />
                )}
                {paymentError && <p className="checkout-error" role="alert">{paymentError}</p>}
                <p className="checkout-demo-note">
                  {fulfillmentType === 'delivery'
                    ? 'Payment uses Razorpay test mode. This demo order is not sent to the restaurant.'
                    : 'Add-on orders will join the same unpaid table bill. Pay once when you are finished.'}
                </p>
                <div className="checkout-form-actions">
                  <button className="button button-light checkout-back" type="button" onClick={() => setCheckoutStep(activeDineInOrder ? 'bill' : 'cart')}>Back to cart</button>
                  <button className="button button-primary checkout-submit" type="submit" disabled={paymentBusy}>
                    {fulfillmentType === 'dine-in'
                      ? activeDineInOrder ? 'Add order to bill' : 'Start dine-in bill'
                      : paymentBusy
                        ? 'Opening payment…'
                        : paymentMethod === 'test-mode'
                          ? 'Pay via Razorpay Test mode'
                          : `${paymentActionLabel} & place order`}
                    <Icon name="arrow" size={18} />
                  </button>
                </div>
              </form>
            )}
            {checkoutStep === 'confirmation' && placedOrder && (
              <div className="order-confirmation" role="status">
                <span className="order-confirmation-icon"><Icon name="check" size={28} /></span>
                <p className="eyebrow">THANK YOU, {placedOrder.name.toUpperCase()}</p>
                <h3>Your order is confirmed</h3>
                <p className="order-reference">Order reference <strong>{placedOrder.reference}</strong></p>
                <button
                  className="button button-light order-status-toggle"
                  type="button"
                  aria-expanded={orderStatusOpen}
                  aria-controls="order-status-panel"
                  onClick={() => setOrderStatusOpen((open) => !open)}
                >
                  {orderStatusOpen
                    ? 'Hide order status'
                    : placedOrder.fulfillmentType === 'dine-in'
                      ? 'Check order status'
                      : 'Track your delivery'}
                </button>
                <section
                  className="order-status-panel"
                  id="order-status-panel"
                  aria-label="Order status"
                  aria-live="polite"
                  hidden={!orderStatusOpen}
                >
                  <p className="eyebrow">DEMO ORDER STATUS</p>
                  <ol className="order-status-steps">
                    {orderStatusSteps.map((step, index) => (
                      <li
                        className={index === 0 ? 'order-status-step order-status-step--current' : 'order-status-step'}
                        key={step}
                        aria-current={index === 0 ? 'step' : undefined}
                      >
                        <span>{index === 0 ? <Icon name="check" size={12} /> : index + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                  <p className="order-status-disclaimer">
                    Demo status only. Live updates are unavailable because this app is not connected to the restaurant.
                  </p>
                </section>
                <div className="order-confirmation-details">
                  <span>{placedOrder.fulfillmentType === 'delivery' ? 'Delivery address' : 'Dine in'}</span>
                  <p>{placedOrder.fulfillmentType === 'delivery' ? placedOrder.address : `Table ${placedOrder.tableNumber}`}</p>
                  <span>Contact</span>
                  <p>{placedOrder.phone}</p>
                  <span>Order total</span>
                  <strong>{formatPrice(placedOrder.total)}</strong>
                </div>
                <div className="checkout-review order-confirmation-items">
                  <h3>Items ordered</h3>
                  {placedOrder.items.map((item) => (
                    <div className="checkout-review-row" key={item.id}>
                      <span>{item.name} <b>× {item.quantity}</b></span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>
                <button
                  className="button button-light order-status-toggle"
                  type="button"
                  aria-expanded={billOpen}
                  aria-controls="order-bill-panel"
                  onClick={() => setBillOpen((open) => !open)}
                >
                  {billOpen ? 'Hide bill' : 'Get Bill'}
                </button>
                <section
                  className="checkout-review order-bill-panel"
                  id="order-bill-panel"
                  aria-label="Itemized bill"
                  aria-live="polite"
                  hidden={!billOpen}
                >
                  <h3>Namma Virundhu · Bill</h3>
                  <p className="order-reference">Order reference <strong>{placedOrder.reference}</strong></p>
                  {placedOrder.items.map((item) => (
                    <div className="checkout-review-row" key={item.id}>
                      <span>{item.name} <b>× {item.quantity}</b></span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                  <div className="checkout-review-row"><span>Subtotal</span><strong>{formatPrice(placedOrder.subtotal)}</strong></div>
                  {placedOrder.fulfillmentType === 'delivery' && (
                    <div className="checkout-review-row">
                      <span>Delivery</span>
                      <strong>{placedOrder.deliveryFee ? formatPrice(placedOrder.deliveryFee) : 'Free'}</strong>
                    </div>
                  )}
                  <div className="checkout-review-row checkout-review-total"><span>Total due</span><strong>{formatPrice(placedOrder.total)}</strong></div>
                  <p className="checkout-demo-note">
                    {placedOrder.paymentId
                      ? `Paid via Razorpay test mode · ${placedOrder.paymentId}`
                      : 'Pay at the restaurant.'}
                  </p>
                </section>
                <p className="checkout-demo-note">
                  Payment is verified by Razorpay test mode. This demo order is not sent to the restaurant.
                </p>
                <button className="button button-primary order-confirmation-done" type="button" onClick={() => { setCartOpen(false); setCheckoutStep('cart') }}>
                  Continue browsing <Icon name="arrow" size={18} />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {authMode && (
        <div className="delivery-auth-layer">
          <main className="delivery-auth-page" aria-labelledby="delivery-auth-title">
            <button
              className="auth-close-button"
              type="button"
              aria-label="Close sign in"
              onClick={() => {
                setAuthMode(null)
                setAuthForCheckout(false)
                setAuthError('')
              }}
            >
              <Icon name="close" size={20} />
            </button>
            <section className="auth-welcome-panel">
              <span className="auth-leaf-mark"><Icon name="leaf" size={26} /></span>
              <p className="eyebrow">A TASTE OF HOME</p>
              <h2>Good food,<br /><em>on its way.</em></h2>
              <p>Sign in for a smoother delivery and keep your favourites close.</p>
              <span className="auth-decoration auth-decoration-one" aria-hidden="true">✳</span>
              <span className="auth-decoration auth-decoration-two" aria-hidden="true">✦</span>
            </section>
            <section className="auth-form-panel">
              <p className="eyebrow">HOME DELIVERY</p>
              <h1 id="delivery-auth-title">{authMode === 'login' ? 'Welcome back' : 'Join our table'}</h1>
              <p className="auth-subtitle">
                {authMode === 'login' ? 'Sign in to continue with delivery.' : 'Create your demo account to get started.'}
              </p>
              <div className="auth-mode-tabs" role="group" aria-label="Choose sign-in or registration">
                <button type="button" className={authMode === 'login' ? 'auth-tab auth-tab-active' : 'auth-tab'} onClick={() => { setAuthMode('login'); setAuthError('') }}>
                  Sign in
                </button>
                <button type="button" className={authMode === 'register' ? 'auth-tab auth-tab-active' : 'auth-tab'} onClick={() => { setAuthMode('register'); setAuthError('') }}>
                  Register
                </button>
              </div>
              <form className="delivery-auth-form" onSubmit={handleAuthSubmit}>
                {authMode === 'register' && (
                  <label className="auth-field">
                    <span>Your name</span>
                    <input
                      type="text"
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      required
                      value={authName}
                      onChange={(event) => setAuthName(event.target.value)}
                      placeholder="e.g. Ananya Kumar"
                    />
                  </label>
                )}
                <label className="auth-field">
                  <span>Email or mobile number</span>
                  <input
                    type="text"
                    autoComplete="username"
                    inputMode="email"
                    required
                    value={authIdentifier}
                    onChange={(event) => setAuthIdentifier(event.target.value)}
                    placeholder="you@example.com or 9876543210"
                  />
                </label>
                <label className="auth-field">
                  <span>Password</span>
                  <input
                    type="password"
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    minLength={6}
                    required
                    value={authPassword}
                    onChange={(event) => setAuthPassword(event.target.value)}
                    placeholder="At least 6 characters"
                  />
                </label>
                {authError && <p className="auth-error" role="alert">{authError}</p>}
                <button className="button button-primary auth-submit" type="submit">
                  {authMode === 'login' ? 'Sign in for delivery' : 'Create demo account'}
                  <Icon name="arrow" size={18} />
                </button>
              </form>
              <p className="auth-demo-note">
                Demo only: any valid email or 10-digit Indian mobile number works. No real account or password is saved.
              </p>
            </section>
          </main>
        </div>
      )}

      {paymentSuccess && (
        <div className="payment-success-layer" role="dialog" aria-modal="true" aria-labelledby="payment-success-title">
          <section className="payment-success-page">
            <span className="payment-success-icon"><Icon name="check" size={30} /></span>
            <p className="eyebrow">DINE-IN BILL PAID</p>
            <h1 id="payment-success-title">Welcome, {paymentSuccess.name || 'friend'}!</h1>
            <p className="payment-success-copy">Your table bill is settled. Thank you for sharing a meal with us.</p>
            <div className="payment-success-receipt">
              <span>Bill reference</span><strong>{paymentSuccess.reference}</strong>
              <span>Paid securely via Razorpay test mode</span><strong>{formatPrice(paymentSuccess.amount)}</strong>
              <span>Payment ID</span><strong>{paymentSuccess.paymentId}</strong>
            </div>
            <p className="payment-success-note">Your order list and unpaid bill have been cleared. You can start a fresh order now.</p>
            <button
              className="button button-primary"
              type="button"
              onClick={() => {
                setPaymentSuccess(null)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              Start a fresh order <Icon name="arrow" size={18} />
            </button>
          </section>
        </div>
      )}

      {toast && <div className="toast-message" role="status"><span><Icon name="check" size={16} /></span>{toast}</div>}
    </div>
  )
}

export default App
