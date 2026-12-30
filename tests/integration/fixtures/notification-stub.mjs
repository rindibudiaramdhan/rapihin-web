import notification from '../../../services/notification/index'

globalThis.fetch = async url => {
  if (url !== 'https://api.saga-gateway.id/whatsapp/send') throw new Error('Unexpected endpoint')
  return Response.json({ message: 'Message sent successfully' })
}

export default notification
