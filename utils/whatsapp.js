export function buildWhatsappLink({items=[], total=0, name='', phone='', address='', phoneNumber=''}){
  const lines = []
  lines.push('Hello, I want to order:')
  if(items.length){
    lines.push('\nItems:')
    items.forEach(it=>{
      lines.push(`- ${it.name} (Size ${it.size}) x${it.qty} — ₹${it.price*it.qty}`)
    })
  }
  lines.push(`\nTotal: ₹${total}`)
  if(name) lines.push(`Name: ${name}`)
  if(phone) lines.push(`Phone: ${phone}`)
  if(address) lines.push(`Address: ${address}`)

  const text = encodeURIComponent(lines.join('\n'))
  const defaultNumber = typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER : '7028661897'
  const rawTarget = phoneNumber || defaultNumber || ''
  const target = String(rawTarget).replace(/\D/g,'')
  if(target) return `https://wa.me/${target}?text=${text}`
  return `https://wa.me/?text=${text}`
}

// New helper: build a user-friendly order message (includes school & class) and return both message and wa.me URL
export function buildOrderWhatsapp({ school, schoolAddress, className, items = [], total = 0, customerName = '', customerPhone = '', address = '', waNumber = '' }){
  const lines = []
  lines.push('Hello, I would like to place an order. Please find the details below:')
  lines.push('')
  lines.push('*Order Details:*')
  items.forEach(it => {
    lines.push(`• Item: ${it.name} (Size ${it.size})`)
    lines.push(`• Quantity: ${it.qty}`)
    if (it.gender) {
      lines.push(`• Gender: ${it.gender.charAt(0).toUpperCase() + it.gender.slice(1)}`)
    }
  })
  lines.push(`• Class: ${className}`)
  lines.push(`• School Name: ${school}`)
  if (schoolAddress) {
    lines.push(`• School Address: ${schoolAddress}`)
  }
  lines.push(`• Price: ₹${items.reduce((s,i)=>s + (i.price||0) * (i.qty||0),0)}`)
  lines.push('')
  lines.push(`*Total Amount Payable:* ₹${total}`)
  lines.push('')
  lines.push('*Customer Information:*')
  lines.push(`Name: ${customerName}`)
  lines.push(`Phone: ${customerPhone}`)
  lines.push(`Address: ${address}`)
  lines.push('')
  lines.push('Kindly confirm the availability and share the payment details and expected delivery timeline.')
  lines.push('')
  lines.push('Thank you.')

  const text = encodeURIComponent(lines.join('\n'))
  const defaultNumber = typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER : '7350137725'
  const rawTarget = waNumber || defaultNumber || ''
  const target = String(rawTarget).replace(/\D/g,'')
  const url = target ? `https://wa.me/${target}?text=${text}` : `https://wa.me/?text=${text}`
  return { message: lines.join('\n'), url }
}

// Helper to build WhatsApp message for school request approval/rejection
export function buildSchoolRequestMessage({ schoolName, status, contactName, notes = '' }) {
  const lines = []
  
  if (status === 'confirmed') {
    lines.push(`Hello ${contactName},`)
    lines.push('')
    lines.push('*Great News!* 🎉')
    lines.push('')
    lines.push(`Your school request for "${schoolName}" has been *approved* and added to our catalog.`)
    lines.push('')
    lines.push('You can now browse and order uniforms for your school on our website.')
    lines.push('')
    if (notes) {
      lines.push(`Note: ${notes}`)
      lines.push('')
    }
    lines.push('Thank you for choosing Araj Uniforms!')
  } else if (status === 'rejected') {
    lines.push(`Hello ${contactName},`)
    lines.push('')
    lines.push('Update regarding your school request')
    lines.push('')
    lines.push(`We regret to inform you that your request for "${schoolName}" could not be approved at this time.`)
    lines.push('')
    if (notes) {
      lines.push(`Reason: ${notes}`)
      lines.push('')
    }
    lines.push('If you have any questions, please feel free to contact us.')
    lines.push('')
    lines.push('Thank you for your understanding.')
  }
  
  return lines.join('\n')
}

// Generate WhatsApp link for school request notification
export function buildSchoolRequestWhatsappLink({ phone, schoolName, status, contactName, notes = '' }) {
  const message = buildSchoolRequestMessage({ schoolName, status, contactName, notes })
  const text = encodeURIComponent(message)
  const target = String(phone).replace(/\D/g, '')
  return target ? `https://wa.me/${target}?text=${text}` : `https://wa.me/?text=${text}`
}
